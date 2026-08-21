import React from "react";
import TLSCertificateDetails from "../TLSCertificateDetails";
import InstallTLSCertificateButton from "./InstallTLSCertificateButton";

function TLSCertificateTestSuccess(props) {

  if (props.result) {
    return (
      <div className="fi-note fi-note-ok fi-mt-4 tls-cert-success">
        <strong>The uploaded certificate and key file were successfully parsed and can be installed.</strong>

        <TLSCertificateDetails cert={props.result.certificate} />

        <InstallTLSCertificateButton onClick={props.onClick} />
      </div>
    )
  }

  return null;

}

export default TLSCertificateTestSuccess;