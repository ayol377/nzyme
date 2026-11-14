import React, {useContext} from 'react';
import {Link} from "react-router-dom";
import {userHasPermission} from "../../util/Tools";
import {UserContext} from "../../App";
import {Dropdown} from "../../ds-ext";

export default function SectionMenuBar({items, activeRoute}) {

  const user = useContext(UserContext);

  const visible = (item) => !item.with_permission || userHasPermission(user, item.with_permission);

  return (
      <ul className="fi-nav fi-tabs-nav section-menu-bar">
        {items.map((item, i) => {
          if (!visible(item)) {
            return null;
          }

          if (item.children) {
            const children = item.children.filter(visible);
            const active = children.some((child) => child.href === activeRoute);

            return (
                <li key={i} className="fi-nav-item">
                  <Dropdown trigger={({open, toggle}) => (
                      <button type="button" className={"fi-tab-link " + (active ? "active" : "")}
                              aria-expanded={open} onClick={toggle}>
                        {item.name} <i className="fa-solid fa-chevron-down" style={{fontSize: ".75em"}} />
                      </button>
                  )}>
                    {({close}) => children.map((child, j) => (
                        <Link key={j} className="fi-menu-item" role="menuitem" onClick={close}
                              data-active={child.href === activeRoute ? "true" : undefined}
                              to={child.href}>
                          {child.name}
                        </Link>
                    ))}
                  </Dropdown>
                </li>
            )
          }

          return (
              <li key={i} className="fi-nav-item">
                <Link className={"fi-tab-link " + (item.href === activeRoute ? "active" : "")} to={item.href}>
                  {item.name}
                </Link>
              </li>
          )
        })}
      </ul>
  )

}
