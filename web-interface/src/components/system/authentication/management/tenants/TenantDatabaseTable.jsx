import React, {useEffect, useState} from "react";
import {Modal} from "../../../../../ds-ext";
import SystemService from "../../../../../services/SystemService";
import {toast} from "react-toastify";
import LoadingSpinner from "../../../../misc/LoadingSpinner";
import numeral from "numeral";
import {humanReadableDatabaseCategoryName} from "../../../../../util/Tools";
import ConfigurationSubmitButton from "../../../../configuration/modal/ConfigurationSubmitButton";
import ConfigurationCloseButton from "../../../../configuration/modal/ConfigurationCloseButton";
import DatabaseUsageStatus, {formatBytes, formatRows} from "../../../database/DatabaseUsageStatus";

const systemService = new SystemService();

export default function TenantDatabaseTable(props) {

  const tenant = props.tenant;
  const sizes = props.sizes;
  const onRefresh = props.onRefresh;

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [retentionDialogOpen, setRetentionDialogOpen] = useState(false);
  const [retentionTimeDays, setRetentionTimeDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);

  const purge = (e, category) => {
    e.preventDefault();

    if (!confirm("Really purge all data of this tenant in the selected data category? This cannot be undone.")) {
      return;
    }

    systemService.purgeDatabaseTenantCategory(category, tenant.organization_id, tenant.id, () => {
      onRefresh();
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

  // After a successful save, every way out (the close button, ×, Escape, the scrim) reloads the sizes and settings.
  const closeRetentionDialog = () => {
    if (submittedSuccessfully) {
      onRefresh();
      setSubmittedSuccessfully(false);
    }
    setRetentionDialogOpen(false);
  }

  if (!tenant || !sizes) {
    return <LoadingSpinner />;
  }

  return (
    <React.Fragment>
      <DatabaseUsageStatus sizes={sizes} onRefresh={() => onRefresh()}>
        <table className="fi-table fi-table-sm fi-mb-0">
          <thead>
          <tr>
            <th>Data Category</th>
            <th>Data Size</th>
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
                <td>{formatBytes(sizes.categories[key])}</td>
                <td>{formatRows(sizes.categories[key])}</td>
                <td>
                  <a href="#"
                     onClick={(e) => openRetentionTimeDialog(e, key, sizes.categories[key].retention_days)}
                     title="Configure Retention Time">
                    {numeral(sizes.categories[key].retention_days).format("0,0")} Days
                  </a>
                </td>
                <td><a href="#" onClick={(e) => purge(e, key)}>Purge</a></td>
              </tr>
            )
          })}
          </tbody>
        </table>
      </DatabaseUsageStatus>

      <Modal open={retentionDialogOpen}
             onClose={closeRetentionDialog}
             title="Edit retention time"
             footer={
               <React.Fragment>
                 <ConfigurationCloseButton submittedSuccessfully={submittedSuccessfully}
                                           onClick={() => {}}
                                           submitting={submitting} />

                 <ConfigurationSubmitButton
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