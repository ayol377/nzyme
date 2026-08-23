#!/usr/bin/env python3
"""
Resolve the final PostgreSQL schema from src/main/resources/db/migrations.xml.

Every changeset lives in that one file and is appended forever, so a column's
current name, type and nullability are the result of replaying the whole
history. Reading only <createTable> and <addColumn> is wrong and has produced
real bugs: columns are renamed, dropped as redundant, and some DDL is issued
as raw <sql> rather than as Liquibase elements.

Usage:
    python3 tools/resolve-schema.py                  # write the markdown reference
    python3 tools/resolve-schema.py <table> [...]    # print specific tables
"""

import re
import sys
import os
import xml.etree.ElementTree as ET
from collections import OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MIGRATIONS = os.path.join(ROOT, 'src/main/resources/db/migrations.xml')
OUTPUT = os.path.join(HERE, 'database-schema.md')


def tag(e):
    return e.tag.split('}')[-1]


class Column:
    __slots__ = ('name', 'type', 'nullable')

    def __init__(self, name, type_, nullable):
        self.name = name
        self.type = type_
        self.nullable = nullable


class Schema:
    def __init__(self):
        self.tables = OrderedDict()
        self.warnings = []

    def table(self, name):
        return self.tables.setdefault(name, OrderedDict())

    def add(self, table, name, type_='?', nullable=True):
        self.table(table)[name] = Column(name, type_, nullable)

    def drop(self, table, name):
        self.tables.get(table, {}).pop(name, None)

    def rename(self, table, old, new):
        cols = self.tables.get(table)
        if not cols or old not in cols:
            return
        rebuilt = OrderedDict()
        for k, v in cols.items():
            if k == old:
                v.name = new
                rebuilt[new] = v
            else:
                rebuilt[k] = v
        self.tables[table] = rebuilt

    def set_nullable(self, table, name, nullable):
        col = self.tables.get(table, {}).get(name)
        if col:
            col.nullable = nullable

    def set_type(self, table, name, type_):
        col = self.tables.get(table, {}).get(name)
        if col:
            col.type = type_


# Raw <sql> blocks carry DDL that no Liquibase element records.
RE_ADD = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s+([\w\[\]() ]+?)(?:\s+(NOT\s+NULL|NULL))?\s*(?:DEFAULT[^;]*)?;', re.I)
RE_DROP = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+DROP\s+COLUMN\s+(?:IF\s+EXISTS\s+)?(\w+)', re.I)
RE_RENAME_COL = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+RENAME\s+(?:COLUMN\s+)?(\w+)\s+TO\s+(\w+)', re.I)
RE_RENAME_TBL = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+RENAME\s+TO\s+(\w+)', re.I)
RE_DROP_TBL = re.compile(r'DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(\w+)', re.I)
RE_ALTER_TYPE = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+ALTER\s+(?:COLUMN\s+)?(\w+)\s+(?:SET\s+DATA\s+)?TYPE\s+([\w\[\]() ]+)', re.I)
RE_SET_NN = re.compile(r'ALTER\s+TABLE\s+(\w+)\s+ALTER\s+(?:COLUMN\s+)?(\w+)\s+(SET|DROP)\s+NOT\s+NULL', re.I)
RE_CREATE_TBL = re.compile(r'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)', re.I)
# Anything that changes structure; used to spot DDL the parser did not consume.
RE_DDL_HINT = re.compile(r'\b(ALTER\s+TABLE|CREATE\s+TABLE|DROP\s+TABLE)\b', re.I)


def column_of(el):
    a = el.attrib
    nullable = True
    for c in el:
        if tag(c) == 'constraints':
            if c.attrib.get('nullable') == 'false':
                nullable = False
            if c.attrib.get('primaryKey') == 'true':
                nullable = False
    return a['name'], a.get('type', '?'), nullable


def apply_sql(s, text, changeset_id):
    consumed = False
    for m in RE_ADD.finditer(text):
        t, n, ty, nn = m.group(1), m.group(2), m.group(3).strip(), m.group(4)
        s.add(t, n, ty, not (nn and nn.upper().startswith('NOT')))
        consumed = True
    for m in RE_DROP.finditer(text):
        s.drop(m.group(1), m.group(2))
        consumed = True
    for m in RE_RENAME_COL.finditer(text):
        s.rename(m.group(1), m.group(2), m.group(3))
        consumed = True
    for m in RE_RENAME_TBL.finditer(text):
        old, new = m.group(1), m.group(2)
        if old in s.tables:
            s.tables[new] = s.tables.pop(old)
        consumed = True
    for m in RE_DROP_TBL.finditer(text):
        s.tables.pop(m.group(1), None)
        consumed = True
    for m in RE_ALTER_TYPE.finditer(text):
        s.set_type(m.group(1), m.group(2), m.group(3).strip())
        consumed = True
    for m in RE_SET_NN.finditer(text):
        s.set_nullable(m.group(1), m.group(2), m.group(3).upper() == 'DROP')
        consumed = True
    for m in RE_CREATE_TBL.finditer(text):
        s.table(m.group(1))
        s.warnings.append(
            f"changeSet '{changeset_id}': CREATE TABLE {m.group(1)} in raw SQL — columns not parsed")
        consumed = True
    if RE_DDL_HINT.search(text) and not consumed:
        s.warnings.append(
            f"changeSet '{changeset_id}': raw SQL contains DDL the parser did not consume")


def walk(s, node, changeset_id=''):
    for ch in node:
        t = tag(ch)
        a = ch.attrib
        if t == 'changeSet':
            walk(s, ch, a.get('id', '?'))
        elif t == 'rollback':
            continue  # never applied forward
        elif t == 'createTable':
            s.tables[a['tableName']] = OrderedDict()
            for c in ch:
                if tag(c) == 'column':
                    n, ty, nu = column_of(c)
                    s.add(a['tableName'], n, ty, nu)
        elif t == 'addColumn':
            for c in ch:
                if tag(c) == 'column':
                    n, ty, nu = column_of(c)
                    s.add(a['tableName'], n, ty, nu)
        elif t == 'dropColumn':
            if a.get('columnName'):
                s.drop(a['tableName'], a['columnName'])
            for c in ch:
                if tag(c) == 'column':
                    s.drop(a['tableName'], c.attrib['name'])
        elif t == 'renameColumn':
            s.rename(a['tableName'], a['oldColumnName'], a['newColumnName'])
        elif t == 'renameTable':
            if a['oldTableName'] in s.tables:
                s.tables[a['newTableName']] = s.tables.pop(a['oldTableName'])
        elif t == 'dropTable':
            s.tables.pop(a['tableName'], None)
        elif t == 'modifyDataType':
            s.set_type(a['tableName'], a['columnName'], a['newDataType'])
        elif t == 'addNotNullConstraint':
            s.set_nullable(a['tableName'], a['columnName'], False)
        elif t == 'dropNotNullConstraint':
            s.set_nullable(a['tableName'], a['columnName'], True)
        elif t == 'sql':
            apply_sql(s, ''.join(ch.itertext()), changeset_id)
        elif t == 'sqlFile':
            s.warnings.append(
                f"changeSet '{changeset_id}': tables from {a.get('path')} are not resolved here")


def resolve():
    s = Schema()
    walk(s, ET.parse(MIGRATIONS).getroot())
    return s


def render(s):
    out = []
    out.append('# Database schema (resolved)\n')
    out.append('Generated by `tools/resolve-schema.py` from `src/main/resources/db/migrations.xml`.')
    out.append('Do not edit by hand — regenerate it.\n')
    out.append('This is the schema **after replaying every changeset**. Columns get renamed and')
    out.append('dropped over the history, and some DDL is issued as raw `<sql>`, so reading')
    out.append('`<createTable>` alone gives a schema that does not exist. Trust this file, or')
    out.append('regenerate it, rather than reading the migrations by eye.\n')
    if s.warnings:
        out.append('## Parser notes\n')
        for w in sorted(set(s.warnings)):
            out.append(f'- {w}')
        out.append('')
    out.append(f'## Tables ({len(s.tables)})\n')
    for name in sorted(s.tables):
        cols = s.tables[name]
        out.append(f'### {name}\n')
        if not cols:
            out.append('_No columns resolved._\n')
            continue
        out.append('| Column | Type | Null |')
        out.append('| ------ | ---- | ---- |')
        for c in cols.values():
            out.append(f'| `{c.name}` | {c.type} | {"yes" if c.nullable else "no"} |')
        out.append('')
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    schema = resolve()
    if len(sys.argv) > 1:
        for want in sys.argv[1:]:
            cols = schema.tables.get(want)
            print(f'--- {want} ---')
            if cols is None:
                print('  <TABLE NOT FOUND>')
                continue
            for c in cols.values():
                print(f'  {c.name:<46} {c.type:<28} {"NULL" if c.nullable else "NOT NULL"}')
    else:
        with open(OUTPUT, 'w') as fh:
            fh.write(render(schema))
        print(f'{len(schema.tables)} tables -> {OUTPUT}')
        for w in sorted(set(schema.warnings)):
            print(f'  note: {w}')
