/*
 * nzyme's frame, built on the IQ library's Shell: the left bar with the
 * areas and their screens, the top bar with the page title, scope, search,
 * tools and the person menu, and the content canvas.
 *
 * The library is used as it is, never forked. Two things are adapted here:
 *
 * Routing. The Shell writes plain <a href> links and moves between screens
 * (palette, g-keys) with its own path-only router, which pushes browser
 * history directly. nzyme routes with react-router. A click on an in-app
 * link anywhere inside the Shell (portals included, since React events
 * bubble through them) is handed to react-router, and when the library's
 * router changes the address itself, react-router is told to catch up.
 *
 * Navigation. The left bar is built from nzyme's own areas, filtered by the
 * signed-in user's subsystems and permissions exactly as the old sidebar
 * was.
 */
import { useContext, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, Binoculars, Boxes, Cable, Clock, Contact, Database, Earth,
  Eye, Fingerprint, Globe, Grid2x2, HeartPulse, Info, KeyRound, Landmark, Layers, LifeBuoy, List,
  Lock, Maximize2, Minimize2, Navigation, Network, Newspaper, Paintbrush, Plane, Plug, PlugZap,
  Puzzle, RadioTower, Route, SatelliteDish, ScanSearch, Server, Share2, ShieldHalf,
  Signpost, Smartphone, Stethoscope, Tag, Trophy, Unlink, UserCog, Users, VenetianMask, Waves,
  Wifi, Workflow, Zap
} from 'lucide-react'

import { Shell } from '@/app/shell'
import { usePath } from '@/app/router'
import { IQ_APPS } from '@/app/apps'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import ApiRoutes from '../util/ApiRoutes'
import { userHasPermission, userHasSubsystem } from '../util/Tools'
import { AlertContext, UserContext } from '../App'
import TapSelector from '../components/misc/TapSelector'
import GlobalTenantSelectorButton from '../components/system/tenantselector/GlobalTenantSelectorButton'

// nzyme's logo, cut from public/static/navlogo_hover.png: the red N mark on
// its own (the app's icon in the left bar's corner, the narrow rail and the
// app switcher) and the wordmark. The wordmark is a mask filled with the text
// colour, so it reads in either IQ theme.
const asset = (file) => window.appConfig.assetsUri + 'static/' + file

function NzymeMark ({ className }) {
  return <img src={asset('nzyme-mark.png')} alt="" className={className} />
}

function NzymeWordmark () {
  const mask = `url("${asset('nzyme-wordmark.png')}") left center / contain no-repeat`
  return (
    <span role="img" aria-label="Nzyme" className="block h-[0.9375rem] w-[3.3rem] bg-current"
          style={{ mask, WebkitMask: mask }} />
  )
}

const NZYME_APP = { id: 'nzyme', name: 'nzyme', purpose: 'Network defense and monitoring', href: '/', icon: NzymeMark }

// The other IQ apps join the switcher only when the build gives their
// address (VITE_APP_<ID>_URL, read by the library), so a nzyme build never
// links to another app's development server.
const env = import.meta.env
const APPS = [NZYME_APP, ...IQ_APPS.filter((a) => env[`VITE_APP_${a.id.toUpperCase()}_URL`])]

/** nzyme's areas and screens. `match` claims a whole subtree for a screen
 *  (NAT owns everything under /ethernet/nat/); `show` gates it. */
function areas (user) {
  const admin = user.is_orgadmin || user.is_superadmin
  const superadmin = user.is_superadmin
  const may = (permission) => userHasPermission(user, permission)
  const has = (subsystem) => userHasSubsystem(user, subsystem)

  return [
    {
      items: [
        { href: ApiRoutes.DASHBOARD, label: 'Briefing', icon: Newspaper, key: 'b' },
        { href: ApiRoutes.LOCATIONS.INDEX, label: 'Locations', icon: Globe }
      ]
    },
    {
      label: 'Ethernet',
      show: has('ethernet'),
      items: [
        { href: ApiRoutes.ETHERNET.OVERVIEW, label: 'Briefing', icon: Newspaper },
        { href: ApiRoutes.ETHERNET.TOPOLOGY.INDEX, label: 'Topology', icon: Workflow },
        { href: ApiRoutes.ETHERNET.ASSETS.INDEX, label: 'Assets', icon: List, key: 'a' },
        { href: ApiRoutes.ETHERNET.BEACONS.INDEX, match: '/ethernet/beacons', label: 'Beacons', icon: Navigation },
        { href: ApiRoutes.ETHERNET.SPOOFING.ARP.INDEX, match: '/ethernet/spoofing/', label: 'Spoofing', icon: VenetianMask },
        { href: ApiRoutes.ETHERNET.RECON.SCANS.INDEX, match: '/ethernet/recon/', label: 'Recon', icon: Binoculars },
        { href: ApiRoutes.ETHERNET.L4.OVERVIEW, label: 'TCP/UDP', icon: Route },
        { href: ApiRoutes.ETHERNET.TRAFFIC_MAP, label: 'Traffic map', icon: Earth },
        { href: ApiRoutes.ETHERNET.VLANS, label: 'VLANs', icon: Layers },
        { href: ApiRoutes.ETHERNET.ICMP.OVERVIEW, match: '/ethernet/icmp', label: 'ICMP', icon: SatelliteDish },
        { href: ApiRoutes.ETHERNET.DNS.INDEX, label: 'DNS', icon: Signpost, key: 'd' },
        { href: ApiRoutes.ETHERNET.REMOTE.SSH.INDEX, label: 'Remote access', icon: Plug },
        { href: ApiRoutes.ETHERNET.TLS.SESSIONS.INDEX, match: '/ethernet/tls/', label: 'TLS', icon: Lock, key: 't' },
        { href: ApiRoutes.ETHERNET.TUNNELS.SOCKS.INDEX, label: 'Tunnels', icon: Cable },
        { href: ApiRoutes.ETHERNET.NAT.TRAVERSAL.STUN_CONNECTIONS.INDEX, match: '/ethernet/nat/', label: 'NAT', icon: Grid2x2 },
        { href: ApiRoutes.ETHERNET.STREAMS.WEBRTC.INDEX, match: '/ethernet/streams/', label: 'Streams', icon: Waves },
        { href: ApiRoutes.ETHERNET.TIME.NTP.INDEX, label: 'Time', icon: Clock },
        { href: ApiRoutes.ETHERNET.PORTAL_INTEGRITY.INDEX, label: 'Portal integrity', icon: Landmark },
        { href: ApiRoutes.ETHERNET.MONITORING.MONITORS.INDEX, match: '/ethernet/monitoring/', label: 'Monitoring', icon: Eye, show: may('ethernet_monitoring_manage') }
      ]
    },
    {
      label: 'WiFi',
      show: has('dot11'),
      items: [
        { href: ApiRoutes.DOT11.OVERVIEW, label: 'Briefing', icon: Newspaper },
        { href: ApiRoutes.DOT11.NETWORKS.BSSIDS.INDEX, label: 'Access points', icon: RadioTower, key: 'w' },
        { href: ApiRoutes.DOT11.CLIENTS.CONNECTED, match: '/dot11/clients/', label: 'Clients', icon: Wifi },
        { href: ApiRoutes.DOT11.MONITORING.CLIENTS.INDEX, label: 'Network clients', icon: ScanSearch },
        { href: ApiRoutes.DOT11.DISCO.INDEX, label: 'Disconnections', icon: Unlink },
        { href: ApiRoutes.DOT11.MONITORING.INDEX, label: 'Monitoring', icon: ShieldHalf, show: may('dot11_monitoring_manage') }
      ]
    },
    {
      label: 'Bluetooth',
      show: has('bluetooth'),
      items: [
        { href: ApiRoutes.BLUETOOTH.OVERVIEW, label: 'Briefing', icon: Newspaper },
        { href: ApiRoutes.BLUETOOTH.DEVICES.INDEX, label: 'Devices', icon: Smartphone },
        { href: ApiRoutes.BLUETOOTH.MONITORING.MONITORS.INDEX, label: 'Monitoring', icon: ShieldHalf, show: may('bluetooth_monitoring_manage') }
      ]
    },
    {
      label: 'UAV',
      show: has('uav'),
      items: [
        { href: ApiRoutes.UAV.INDEX, label: 'UAVs', icon: Plane },
        { href: ApiRoutes.UAV.TYPES.INDEX, label: 'Types', icon: Fingerprint },
        { href: ApiRoutes.UAV.MONITORING.INDEX, label: 'Monitoring', icon: ShieldHalf, show: may('uav_monitoring_manage') }
      ]
    },
    {
      label: 'Context',
      items: [
        { href: ApiRoutes.CONTEXT.MAC_ADDRESSES.INDEX, label: 'MAC addresses', icon: Contact },
        { href: ApiRoutes.CONTEXT.NETWORKS.INDEX, label: 'Networks', icon: Info }
      ]
    },
    {
      label: 'Alerts',
      show: may('alerts_view') || may('alerts_manage'),
      items: [
        { href: ApiRoutes.ALERTS.INDEX, label: 'Overview', icon: Trophy, key: 'l' },
        { href: ApiRoutes.ALERTS.SUBSCRIPTIONS.INDEX, label: 'Subscriptions', icon: Zap, show: admin }
      ]
    },
    {
      label: 'System',
      show: admin,
      items: [
        { href: ApiRoutes.SYSTEM.CLUSTER.INDEX, label: 'Cluster and nodes', icon: Network, show: superadmin },
        { href: ApiRoutes.SYSTEM.TAPS.INDEX, label: 'Taps', icon: Server },
        { href: ApiRoutes.SYSTEM.CONNECT, label: 'Nzyme Connect', icon: PlugZap, show: superadmin },
        { href: ApiRoutes.SYSTEM.EVENTS.INDEX, label: 'Events and actions', icon: Zap, show: superadmin },
        {
          href: ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.EVENTS_PAGE(user.organization_id),
          label: 'Events and actions',
          icon: Zap,
          show: user.is_orgadmin && !superadmin
        },
        // Org events sit under the organization's path; they belong to the item above.
        { href: ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX, label: superadmin ? 'Authentication' : 'Organization', icon: Users, unless: '/events' },
        { href: ApiRoutes.SYSTEM.DATABASE.INDEX, label: 'Database', icon: Database, show: superadmin },
        { href: ApiRoutes.SYSTEM.INTEGRATIONS.INDEX, label: 'Integrations', icon: Puzzle, show: superadmin },
        { href: ApiRoutes.SYSTEM.HEALTH.INDEX, label: 'Health console', icon: Stethoscope, show: superadmin },
        { href: ApiRoutes.SYSTEM.MONITORING.INDEX, label: 'Monitoring and metrics', icon: HeartPulse, show: superadmin },
        { href: ApiRoutes.SYSTEM.CRYPTO.INDEX, label: 'Keys and certificates', icon: KeyRound, show: superadmin },
        { href: ApiRoutes.SYSTEM.PUBLIC_DASHBOARDS, label: 'Public dashboards', icon: Share2, show: superadmin },
        { href: ApiRoutes.SYSTEM.LOOKANDFEEL, label: 'Look and feel', icon: Paintbrush, show: superadmin },
        { href: ApiRoutes.SYSTEM.SUBSYSTEMS, label: 'Subsystems', icon: Boxes, show: superadmin },
        { href: ApiRoutes.SYSTEM.VERSION, label: 'Version', icon: Tag, show: superadmin }
      ]
    }
  ]
}

/** Whether a screen is the one shown, as the old sidebar decided it. */
function isCurrent (item, pathname) {
  if (item.unless && pathname.includes(item.unless)) return false
  if (item.href === '/') return pathname === '/'
  return pathname.startsWith(item.match || item.href)
}

function navFor (user, pathname) {
  return areas(user)
    .filter((group) => group.show !== false)
    .map((group) => ({
      label: group.label,
      items: group.items
        .filter((item) => item.show !== false)
        .map(({ href, label, icon, key, match, unless }) => ({
          href, label, icon, key, current: isCurrent({ href, match, unless }, pathname)
        }))
    }))
    .filter((group) => group.items.length > 0)
}

const ICON_BUTTON = 'flex size-9 flex-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground'

/** An icon-only control in the top bar, labelled by its tooltip. */
function TopTool ({ label, children }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

function Tools ({ user, alerts, narrowModeEnabled, setNarrowModeEnabled }) {
  const level = alerts && alerts.health_indicator_level
  const healthTone = level === 'RED' ? 'text-destructive' : level === 'ORANGE' ? 'text-warning' : ''
  const alerting = alerts && alerts.has_active_alerts

  return (
    <>
      {user.is_superadmin && (
        <TopTool label={level === 'RED' || level === 'ORANGE' ? 'Health console: needs attention' : 'Health console'}>
          <a href={ApiRoutes.SYSTEM.HEALTH.INDEX} aria-label="Health console" className={`${ICON_BUTTON} ${healthTone}`}>
            <Activity aria-hidden className="size-4" />
          </a>
        </TopTool>
      )}

      {(userHasPermission(user, 'alerts_view') || userHasPermission(user, 'alerts_manage')) && (
        <TopTool label={alerting ? 'Alerts: active' : 'Alerts'}>
          <a href={ApiRoutes.ALERTS.INDEX} aria-label="Alerts" className={`${ICON_BUTTON} ${alerting ? 'text-destructive' : ''}`}>
            <Bell aria-hidden className="size-4" />
          </a>
        </TopTool>
      )}

      <TopTool label={narrowModeEnabled ? 'Full width' : 'Narrow width'}>
        <button type="button" aria-pressed={narrowModeEnabled} aria-label={narrowModeEnabled ? 'Full width' : 'Narrow width'}
                className={ICON_BUTTON} onClick={() => setNarrowModeEnabled(!narrowModeEnabled)}>
          {narrowModeEnabled ? <Maximize2 aria-hidden className="size-4" /> : <Minimize2 aria-hidden className="size-4" />}
        </button>
      </TopTool>

      <TopTool label="Help">
        <a href="https://go.nzyme.org/help" target="_blank" rel="noreferrer" aria-label="Help" className={ICON_BUTTON}>
          <LifeBuoy aria-hidden className="size-4" />
        </a>
      </TopTool>
    </>
  )
}

/** Hands in-app link clicks to react-router, as the library's own router
 *  would have taken them: same origin, plain left click, no target. */
function useRouterLinks () {
  const navigate = useNavigate()

  return (e) => {
    const a = e.target.closest && e.target.closest('a')
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (a.target || a.hasAttribute('download')) return
    const to = new URL(a.href, window.location.href)
    if (to.origin !== window.location.origin) return
    if (to.hash && to.pathname === window.location.pathname && to.search === window.location.search) return
    e.preventDefault()
    navigate(to.pathname + to.search + to.hash)
  }
}

/** The library's router pushes history itself (palette, g-keys); bring
 *  react-router to the same address when it does. */
function useFollowLibraryRouter () {
  const navigate = useNavigate()
  const location = useLocation()
  const libraryPath = usePath()

  useEffect(() => {
    if (libraryPath !== location.pathname) {
      navigate(window.location.pathname + window.location.search + window.location.hash, { replace: true })
    }
  }, [libraryPath, location.pathname, navigate])
}

function initials (name) {
  return (name || '?').split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('')
}

export default function IqShell ({ branding, narrowModeEnabled, setNarrowModeEnabled, onLogout, children }) {
  const user = useContext(UserContext)
  const alerts = useContext(AlertContext)
  const { pathname } = useLocation()
  const onClick = useRouterLinks()
  useFollowLibraryRouter()

  const nav = navFor(user, pathname)
  const current = nav.flatMap((g) => g.items.map((item) => ({ item, group: g }))).find(({ item }) => item.current)
  // A screen named only by its role in an area ("Briefing", "Overview",
  // "Monitoring") is titled with the area too: "WiFi monitoring".
  const generic = ['Briefing', 'Overview', 'Monitoring']
  const title = !current ? 'nzyme'
    : current.group.label && generic.includes(current.item.label)
      ? `${current.group.label} ${current.item.label.toLowerCase()}`
      : current.item.label

  const settings = {
    href: ApiRoutes.USERPROFILE.PROFILE,
    label: 'Profile and settings',
    icon: UserCog,
    current: pathname.startsWith(ApiRoutes.USERPROFILE.PROFILE)
  }

  // A custom sidebar title replaces the wordmark, as it always has.
  const custom = branding && branding.sidebar_title_text && branding.sidebar_title_text !== 'nzyme'
  const product = custom ? branding.sidebar_title_text : <NzymeWordmark />

  return (
    // display: contents keeps the Shell's own full-window layout.
    <div style={{ display: 'contents' }} onClick={onClick}>
      <Shell
        product={product}
        app={NZYME_APP.id}
        apps={APPS}
        title={title}
        titleHref={current ? current.item.href : undefined}
        nav={nav}
        settings={settings}
        scope={
          <div className="flex h-full items-center gap-1 px-1">
            <TapSelector />
            <GlobalTenantSelectorButton />
          </div>
        }
        tools={<Tools user={user} alerts={alerts} narrowModeEnabled={narrowModeEnabled} setNarrowModeEnabled={setNarrowModeEnabled} />}
        person={{ name: user.name, initials: initials(user.name), onSignOut: () => onLogout({ preventDefault () {} }) }}
      >
        {children}
      </Shell>
    </div>
  )
}
