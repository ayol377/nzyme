import React from "react";
import AssetImage from "./AssetImage";

/** Shown while the API handshake and session fetch are still in flight.
 *  The two Miller layers stack into one mark, quiet on the scene ground. */
function InitializingPage() {

  return (
      <div className="fi-scene fi-solo">
        <div style={{position: "relative", display: "grid", placeItems: "center"}}>
          <AssetImage filename="loading-miller.png"
                      className="fi-boot-mark"
                      alt="nzyme is initializing" />

          <AssetImage filename="loading-miller_layer2.png"
                      className="fi-boot-mark fi-boot-mark-layer2"
                      alt="" />
        </div>
      </div>
  )

}

export default InitializingPage;
