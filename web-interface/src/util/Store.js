const localStorage = window.localStorage

const Store = {
  set (key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },

  get (key) {
    // The old dark/light toggle is gone; the IQ theme marks dark mode with the "dark" class on <html>. Charts and
    // graphs still ask for "dark_mode", so answer from the theme that is actually showing.
    if (key === 'dark_mode') {
      return document.documentElement.classList.contains('dark')
    }

    const value = localStorage.getItem(key)
    if (value === undefined || value === null) {
      return undefined
    }

    try {
      return JSON.parse(value)
    } catch (e) {
      return value
    }
  },

  delete (key) {
    localStorage.removeItem(key)
  }
}

export default Store
