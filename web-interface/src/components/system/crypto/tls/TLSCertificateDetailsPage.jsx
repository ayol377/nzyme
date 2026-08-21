import React, {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import ClusterService from "../../../../services/ClusterService";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import Routes from "../../../../util/ApiRoutes";
import CryptoService from "../../../../services/CryptoService";
import {toast} from "react-toastify";
import TLSCertificateDetails from "./TLSCertificateDetails";
import TLSCertificateHelp from "./TLSCertificateHelp";
import TLSCertificateUploadForm from "./form/TLSCertificateUploadForm";
import usePageTitle from "../../../../util/UsePageTitle";

const clusterService = new ClusterService()
const cryptoService = new CryptoService();

function TLSCertificateDetailsPage() {

  usePageTitle("TLS Certificate Details");

  const { nodeUUID } = useParams()

  const [node, setNode] = useState(null)
  const [certificate, setCertificate] = useState(null)

  useEffect(() => {
    clusterService.findNode(nodeUUID, setNode)
    cryptoService.findTLSCertificateOfNode(nodeUUID, setCertificate)
  }, [nodeUUID, setNode, certificate])

  const regenerateSelfSignedCertificate = function() {
    if (!confirm("Really re-generate self-signed TLS certificate for this node? This will replace the existing " +
        "certificate. Note that the nzyme HTTP server on this node will restart and you will likely experience a brief " +
        "loss of connection.")) {
      return;
    }

    cryptoService.regenerateSelfSignedTLSCertificate(nodeUUID, function() {
      toast.success('TLS certificate re-generated.');
      setCertificate(null);
    });
  }

  const installCertificate = function(formData) {
    if (!confirm("Really install individual TLS certificate for this node? This will replace the existing " +
        "certificate. Note that the nzyme HTTP server on this node will restart and you will likely experience a brief " +
        "loss of connection.")) {
      return;
    }

    cryptoService.installIndividualTLSCertificate(nodeUUID, formData, function() {
      toast.success('TLS certificate installed.');
      setCertificate(null);
    })
  }

  if (!node || !certificate) {
    return <LoadingSpinner />
  }

  return (
      <div>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><a href={Routes.SYSTEM.CRYPTO.INDEX}>Crypto</a></li>
                <li className="fi-breadcrumb-item">TLS</li>
                <li className="fi-breadcrumb-item active" aria-current="page">{node.name}</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <a className="fi-btn fi-btn-light fi-float-end" href={Routes.SYSTEM.CRYPTO.INDEX}>Back</a>
          </div>

          <div className="fi-col-12">
            <h1>
              TLS Certificate of Node &quot;{node.name}&quot;{' '}
            </h1>
          </div>

          <div className="fi-row fi-mt-3">
            <div className="fi-col-6">
              <div className="fi-card">
                <div className="fi-card-body">
                  <h3>Certificate Information</h3>

                  <TLSCertificateDetails cert={certificate} />

                  <hr />

                  <p>
                    You can replace the current certificate with a newly generated self-signed certificate that will be
                    valid for 12 months.
                  </p>

                  <button className="fi-btn fi-btn-sm fi-btn-ghost" onClick={regenerateSelfSignedCertificate}>
                    Replace with new self-signed certificate
                  </button>
                </div>
              </div>
            </div>

            <div className="fi-col-6">
              <div className="fi-card">
                <div className="fi-card-body">
                  <h3>Load Certificate from Disk</h3>

                  <p>
                    You can place a certificate in the nzyme cryptography folder on the local disk of this node.
                    It will always be loaded before any wildcard or custom certificate is considered. This can be
                    especially useful in automatically deployed environments under configuration management.
                  </p>

                  <p>
                    Learn more about this in the <a href="https://go.nzyme.org/load-tlscert-disk">nzyme documentation</a>.
                  </p>

                  <p>
                    <strong>The nzyme certificate load order is the following:</strong>
                  </p>

                  <ol>
                    <li>Local disk</li>
                    <li>Wildcard certificate that matches the node (loaded from database)</li>
                    <li>Individual certificate assigned to node (loaded from database)</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          <div className="fi-row fi-mt-3">
            <div className="fi-col-6">
              <div className="fi-card">
                <div className="fi-card-body">
                  <h3>Install Individual Certificate</h3>

                  <p>Use this form to upload an individual TLS certificate for this nzyme node.</p>

                  <TLSCertificateHelp />

                  <TLSCertificateUploadForm onInstall={installCertificate} />

                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
  )
}

export default TLSCertificateDetailsPage;