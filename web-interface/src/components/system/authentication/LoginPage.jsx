import React, {useRef, useState} from 'react'
import AuthenticationService from '../../../services/AuthenticationService'
import Store from "../../../util/Store";
import LoginFailedMessage from "./LoginFailedMessage";
import LoginImage from "./LoginImage";
import usePageTitle from "../../../util/UsePageTitle";

const authenticationService = new AuthenticationService();

function LoginPage(props) {

  usePageTitle("Login");

  const onActionCompleted = props.onActionCompleted;
  const customImage = props.customImage;

  const mask = useRef();
  const [isMasked, setIsMasked] = useState(true);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const DEFAULT_TEXT = "Sign In";

  const [submitText, setSubmitText] = useState(DEFAULT_TEXT)
  const [success, setSuccess] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);
  const [loginFailedMessage, setLoginFailedMessage] = useState(null);

  const toggleMask = function() {
    if (isMasked) {
      // Unmask password.
      mask.current.classList.remove('fi-text-muted');
      setIsMasked(false);
    } else {
      // Mask password.
      mask.current.classList.add('fi-text-muted');
      setIsMasked(true);
    }
  }

  const onSubmit = function(e) {
    e.preventDefault()
    setLoginFailed(false);

    setSubmitText("Signing in ...")

    authenticationService.createSession(username, password, function(sessionId) {
      setSuccess(true);
      setSubmitText("Success! Please wait...");

      Store.set('sessionid', sessionId)
      onActionCompleted();
    }, function(message) {
      setSubmitText(DEFAULT_TEXT)
      setLoginFailed(true);
      setLoginFailedMessage(message);
    })
  }

  const updateValue = function(e, setter) {
    setter(e.target.value);
  }

  return (
    <div className="fi-scene fi-auth">
      <div className="fi-auth-card">
        <div className="fi-auth-form">
          <h1>Welcome back.</h1>

          <p>Please enter your account details.</p>

          <hr />

          <LoginFailedMessage show={loginFailed} message={loginFailedMessage} />

          <form onSubmit={onSubmit}>
            <div className="fi-mb-2">
              <label className="fi-label" htmlFor="username">Username</label>
              <input type="text"
                     id="username"
                     className="fi-input"
                     value={username}
                     onChange={(e) => { updateValue(e, setUsername) }}
                     required />
            </div>

            <div className="fi-mb-4">
              <label className="fi-label" htmlFor="password">Password</label>
              <div className="fi-auth-secret">
                <input type={isMasked ? "password" : "text"}
                       id="password"
                       className="fi-input"
                       value={password}
                       onChange={(e) => { updateValue(e, setPassword) }}
                       required />
                <i className="fa fa-eye fi-auth-reveal"
                   title={isMasked ? "Show password" : "Hide password"}
                   onClick={toggleMask} ref={mask} />
              </div>
            </div>

            <div className="fi-pt-1">
              <button className={"fi-btn fi-btn-block " + (success ? "fi-btn-ok" : "fi-btn-light")} type="submit">
                {success ? <i className="fa-solid fa-thumbs-up"></i> : null } {submitText}
              </button>
            </div>
          </form>
        </div>

        <div className="fi-auth-visual">
          <LoginImage customImage={customImage} />
        </div>
      </div>
    </div>
  )

}

export default LoginPage
