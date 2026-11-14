import React  from "react";
import {Link, useParams} from "react-router-dom";
import usePageTitle from "../../../../util/UsePageTitle";
import ApiRoutes from "../../../../util/ApiRoutes";
import FullCopyShortenedId from "../../../shared/FullCopyShortenedId";
import RTSPStreamDetails from "./RTSPStreamDetails";

export default function RTSPStreamDetailsPage() {

  usePageTitle("RTSP Stream Details");

  const { sessionKey } = useParams();


  return (
    <React.Fragment>
      <div className="fi-row fi-mt-3">
        <div className="fi-col-10">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item">Streams</li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.STREAMS.RTSP.INDEX}>RTSP Sessions</Link></li>
              <li className="fi-breadcrumb-item active">{sessionKey}</li>
            </ol>
          </nav>
        </div>
        <div className="fi-col-2">
          <Link to={ApiRoutes.ETHERNET.STREAMS.RTSP.INDEX} className="fi-btn fi-btn-light fi-float-end">
            Back
          </Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <h1>
            RTSP Stream {<FullCopyShortenedId value={sessionKey} />}
          </h1>
        </div>
      </div>

      <RTSPStreamDetails sessionKey={sessionKey} />
    </React.Fragment>
  )


}