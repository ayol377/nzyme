import React from 'react'

function Footer () {
  return (
    <footer className="fi-footer">
      <p className="fi-footer-motto" style={{ margin: 0 }}>pugnantis latus defensantes</p>

      <p style={{ margin: 0, textAlign: 'right' }}>
        Icons are <a href="https://fontawesome.com/" target="_blank" rel="noreferrer">FontAwesome CC BY 4.0</a>
        <br />
        Time zone data © OpenStreetMap contributors
      </p>
    </footer>
  )
}

export default Footer
