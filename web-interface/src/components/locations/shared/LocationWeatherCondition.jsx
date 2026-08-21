import React from 'react';

/*
 * The observation carries only a display name and a severity — there is no
 * icon code in the feed — so the icon is chosen from the text the weather
 * service reports. Severity still drives the colour, which keeps the two
 * signals separate: the glyph says what the weather is, the colour says
 * whether it matters.
 */

const CONDITION_ICONS = [
  [/thunder|lightning|squall/i, 'fa-cloud-bolt'],
  [/tornado|funnel/i, 'fa-tornado'],
  [/hurricane|tropical storm/i, 'fa-hurricane'],
  [/freezing|sleet|ice pellet|hail|icy/i, 'fa-icicles'],
  [/snow|flurr|blizzard|wintry/i, 'fa-snowflake'],
  [/heavy rain|downpour|shower/i, 'fa-cloud-showers-heavy'],
  [/rain|drizzle|precipitation/i, 'fa-cloud-rain'],
  [/fog|mist|haze|smoke|dust|ash/i, 'fa-smog'],
  [/wind|breez|gale/i, 'fa-wind'],
  [/overcast|mostly cloudy|broken/i, 'fa-cloud'],
  [/partly|scattered|few clouds|mostly (clear|sunny)/i, 'fa-cloud-sun'],
  [/clear|sunny|fair/i, 'fa-sun'],
  [/cloud/i, 'fa-cloud']
];

function iconFor(displayName) {
  if (!displayName) {
    return 'fa-circle-question';
  }

  for (const [pattern, icon] of CONDITION_ICONS) {
    if (pattern.test(displayName)) {
      return icon;
    }
  }

  return 'fa-cloud-sun';
}

function toneFor(severity) {
  if (severity == null) return 'fi-text-faint';
  if (severity >= 5) return 'fi-text-danger';
  if (severity >= 1) return 'fi-text-warn';
  return 'fi-text-ok';
}

export default function LocationWeatherCondition({environment}) {

  const renderIndicator = (displayName, severity) => {
    return <i className={`fa-solid ${iconFor(displayName)} ${toneFor(severity)} fi-weather-icon`}
              title={displayName || 'No condition data'} />;
  };

  if (!environment || environment.condition == null) {
    return (
      <span className="fi-text-muted">
        {renderIndicator(null, null)}no condition data
      </span>
    );
  }

  return (
    <span>
      {renderIndicator(environment.condition.display_name, environment.condition.severity)}
      {environment.condition.display_name}
    </span>
  );
}
