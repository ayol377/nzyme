/* Side-effect module: patches axios before anything creates an instance.
   It must be the first import of the demo entry point — axios instances
   snapshot the default adapter at creation time. */
import { installDemoMode, holdLoadForScreenshot } from './index'

installDemoMode()
holdLoadForScreenshot()
