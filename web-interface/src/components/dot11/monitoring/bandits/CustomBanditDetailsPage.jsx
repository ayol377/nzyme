import React, {useEffect, useState} from "react";
import ApiRoutes from "../../../../util/ApiRoutes";
import {Link, Navigate, useParams} from "react-router-dom";
import Dot11Service from "../../../../services/Dot11Service";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import {toast} from "react-toastify";
import moment from "moment/moment";
import CustomBanditFingerprints from "./CustomBanditFingerprints";
import usePageTitle from "../../../../util/UsePageTitle";

const dot11Service = new Dot11Service();

function CustomBanditDetailsPage() {

  const {id} = useParams();

  const [bandit, setBandit] = useState();

  const [revision, setRevision] = useState(0);

  const [newFingerprint, setNewFingerprint] = useState("");
  const [fingerprintFormSubmitting, setFingerprintFormSubmitting] = useState(false);

  const [redirect, setRedirect] = useState(false);

  usePageTitle(bandit ? `Bandit: ${bandit.name}` : "Bandit Details");

  const fingerprintFormEnabled = () => {
    return newFingerprint.trim().length === 64 && !bandit.fingerprints.includes(newFingerprint)
  }

  const addFingerprint = (fingerprint) => {
    setFingerprintFormSubmitting(true);
    dot11Service.addFingerprintToCustomBandit(bandit.id, fingerprint, () => {
      toast.success('Fingerprint added to bandit.');
      setFingerprintFormSubmitting(false);
      setNewFingerprint("");
      setRevision(revision+1);
    })
  }

  const onDeleteFingerprint = (e, fingerprint) => {
    e.preventDefault();

    if (!confirm("Really delete bandit fingerprint?")) {
      return;
    }

    dot11Service.deleteFingerprintOfCustomBandit(bandit.id, fingerprint, () => {
      toast.success('Fingerprint deleted.');
      setRevision(revision+1);
    })
  }

  const onDelete = (e) => {
    e.preventDefault();

    if (!confirm("Really delete bandit?")) {
      return;
    }

    dot11Service.deleteCustomBandit(bandit.id, () => {
      toast.success('Custom bandit deleted.');
      setRedirect(true);
    });
  }

  useEffect(() => {
    dot11Service.findCustomBandit(id, setBandit);
  }, [id, revision]);

  if (redirect) {
    return <Navigate to={ApiRoutes.DOT11.MONITORING.BANDITS.INDEX} />
  }

  if (!bandit) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-7">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.OVERVIEW}>WiFi</Link></li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.MONITORING.INDEX}>Monitoring</Link></li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.MONITORING.BANDITS.INDEX}>Bandits</Link></li>
                <li className="fi-breadcrumb-item">Custom</li>
                <li className="fi-breadcrumb-item active" aria-current="page">{bandit.name}</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-5">
            <span className="fi-float-end">
              <Link className="fi-btn fi-btn-ghost" to={ApiRoutes.DOT11.MONITORING.BANDITS.INDEX}>Back</Link>{' '}
              <a className="fi-btn fi-btn-danger" href="" onClick={onDelete}>Delete</a>{' '}
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.DOT11.MONITORING.BANDITS.EDIT(bandit.id)}>Edit</Link>
            </span>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>
              Custom Bandit &quot;{bandit.name}&quot;
            </h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Metadata</h3>

                <dl className="fi-mb-0">
                  <dt>Created at</dt>
                  <dd title={moment(bandit.created_at).format()}>{moment(bandit.created_at).fromNow()}</dd>
                  <dt>Last changed at</dt>
                  <dd title={moment(bandit.updated_at).format()}>{moment(bandit.updated_at).fromNow()}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Description</h3>

                <p className="fi-mb-0">
                  {bandit.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Fingerprints</h3>

                <p>
                  You can learn more about fingerprints in
                  the <a href="https://go.nzyme.org/wifi-fingerprinting">documentation</a>.
                </p>

                <CustomBanditFingerprints fingerprints={bandit.fingerprints} onDelete={onDeleteFingerprint} />

                <div className="fi-inputgroup fi-mb-0 fi-mt-3">
                  <input type="text"
                         className="fi-input"
                         placeholder="500f6ae3f2724911c6a36da4185992f5f2fb6b51fdfeab1bf7264d12123fbc96"
                         value={newFingerprint}
                         onChange={(e) => setNewFingerprint(e.target.value)} />
                  <button className="fi-btn fi-btn-ghost"
                          disabled={!fingerprintFormEnabled()}
                          onClick={() => { addFingerprint(newFingerprint) }}>
                    {fingerprintFormSubmitting ? "Please wait..." : "Add Fingerprint"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default CustomBanditDetailsPage;