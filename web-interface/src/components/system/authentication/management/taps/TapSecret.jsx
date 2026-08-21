import React, { useCallback, useState, useEffect } from 'react'

const STARS = '****************************************************************'

function TapSecret (props) {

  const plainSecret = props.secret;
  const onCycle = props.onCycle;

  const [secret, setSecret] = useState(STARS)
  const [buttonText, setButtonText] = useState('Show Secret')
  const [toggled, setToggled] = useState(false)

  const toggle = useCallback(() => {
    if (toggled) {
      setSecret(STARS)
      setToggled(false)
      setButtonText('Show Secret')
    } else {
      setSecret(plainSecret)
      setToggled(true)
      setButtonText('Hide Secret')
    }
  }, [toggled, plainSecret])

  useEffect(() => {
    if (toggled) {
      setSecret(plainSecret)
    }
  }, [toggled])

  return (
  <div className="tap-secret">
    <form className="">
      <input type="text" className="fi-input" placeholder={secret} value={secret} readOnly={true} />
      <label>Secret</label>
    </form>

    <div className="fi-mt-2">
      <button className="fi-btn fi-btn-sm fi-btn-light" onClick={toggle}>{buttonText}</button>&nbsp;
      <button className="fi-btn fi-btn-sm fi-btn-warn" onClick={onCycle}>Cycle Secret</button>
    </div>
  </div>
  )
}

export default TapSecret