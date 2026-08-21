import React, {useEffect, useState} from "react";
import {Modal} from "../../../../../ds-ext";
import SystemService from "../../../../../services/SystemService";
import {toast} from "react-toastify";
import LoadingSpinner from "../../../../misc/LoadingSpinner";
import numeral from "numeral";
import {humanReadableDatabaseCategoryName} from "../../../../../util/Tools";
import ConfigurationSubmitButton from "../../../../configuration/modal/ConfigurationSubmitButton";
import ConfigurationCloseButton from "../../../../configuration/modal/ConfigurationCloseButton";

const systemService = new SystemService();

export default function TenantDatabaseTable(props) {

  const tenant = props.tenant;

  const [sizes, setSizes] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [retentionDialogOpen, setRetentionDialogOpen] = useState(false);
  const [retentionTimeDays, setRetentionTimeDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);

  const [revision, setRevision] = useState(new Date());

  const purge = (e, category) => {
    e.preventDefault();

    if (!confirm("Really purge all data of this tenant in the selected data category? This cannot be undone.")) {
      return;
    }

    systemService.purgeDatabaseTenantCategory(category, tenant.organization_id, tenant.id, () => {
      setRevision(new Date());
      toast.success('Data purge request submitted. It can take a while to complete.');
    });
  }

  const openRetentionTimeDialog = (e, category, currentRetentionTimeDays) => {
    e.preventDefault();

    setSelectedCategory(category);
    setRetentionTimeDays(currentRetentionTimeDays);
    setRetentionDialogOpen(true);
  }

  const readyToSubmit = () => {
    return retentionTimeDays && retentionTimeDays > 0;
  }

  const submit = (e) => {
    e.preventDefault();

    if (retentionTimeDays <= 0) {
      return;
    }

    setSubmitting(true);
    systemService.setDatabaseCategoryRetentionTime(selectedCategory, tenant.organization_id, tenant.id, retentionTimeDays, () => {
      setSubmittedSuccessfully(true);
      setSubmitting(false);
    });
  }

  const onFinishedClick = (e) => {
    e.preventDefault();

    setRevision(new Date());
    setSubmittedSuccessfully(false);
  }

  useEffect(() => {
    if (tenant) {
      setSizes(null);
      systemService.getDatabaseTenantSizes(setSizes, tenant.organization_id, tenant.id);
    }
  }, [tenant, revision]);

  if (!tenant || !sizes) {
    return <LoadingSpinner />;
  }

  return (
    <React.Fragment>
      <table className="fi-table fi-table-sm fi-mb-0">
        <thead>
        <tr>
          <th>Data Category</th>
          <th>Rows</th>
          <th>Retention Time</th>
          <th>&nbsp;</th>
        </tr>
        </thead>
        <tbody>
        {Object.keys(sizes.categories).sort().map((key, i) => {
          return (
            <tr key={i}>
              <td>{humanReadableDatabaseCategoryName(key)}</td>
              <td>{numeral(sizes.categories[key].rows).format("0,0")}</td>
              <td>
                <a href="#"
                   onClick={(e) => openRetentionTimeDialog(e, key, sizes.categories[key].retention_days)}
                   title="Configure retention time">
                  {numeral(sizes.categories[key].retention_days).format("0,0")} Days
                </a>
              </td>
              <td><a href="#" onClick={(e) => purge(e, key)}>Purge</a></td>
            </tr>
          )
        })}
        </tbody>
      </table>

      <Modal open={retentionDialogOpen}
             onClose={() => setRetentionDialogOpen(false)}
             title="Edit retention time"
             footer={
               <React.Fragment>
                 <ConfigurationCloseButton submittedSuccessfully={submittedSuccessfully}
                                           onClick={() => {}}
                                           submitting={submitting} />

                 <ConfigurationSubmitButton onFinishedClick={onFinishedClick}
                                            onClick={submit}
                                            disabled={!readyToSubmit()}
                                            submitting={submitting}
                                            submittedSuccessfully={submittedSuccessfully} />
               </React.Fragment>
             }>
              <label className="fi-mb-2" htmlFor="retention-time-days">
                Retention time of data category <em>{humanReadableDatabaseCategoryName(selectedCategory)}</em>:
              </label>
              <div className="fi-inputgroup">
                <input type="number"
                       className="fi-input"
                       autoComplete="off"
                       id="retention-time-days"
                       value={retentionTimeDays} onChange={(e) => setRetentionTimeDays(e.target.value)}/>
                <span className="fi-inputgroup-text">Days</span>
              </div>
      </Modal>
    </React.Fragment>
  )

}