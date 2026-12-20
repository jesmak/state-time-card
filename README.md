# State time card

Home Assistant dashboard card for how much of each day an entity spent in each of its states, with today's timeline and
a bar per day.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/desk-light.png#gh-light-mode-only" width="400" alt="A desk's standing and sitting time today as two tiles, each filled as high as its share and with its daily average, today's timeline from midnight, and two weeks of stacked daily bars">
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/desk-dark.png#gh-dark-mode-only" width="400" alt="A desk's standing and sitting time today as two tiles, each filled as high as its share and with its daily average, today's timeline from midnight, and two weeks of stacked daily bars">
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/screen-time-light.png#gh-light-mode-only" width="400" alt="A TV's playing and paused time today as two tiles, 90 percent playing, and two weeks of daily bars, the oldest days empty where the history runs out">
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/screen-time-dark.png#gh-dark-mode-only" width="400" alt="A TV's playing and paused time today as two tiles, 90 percent playing, and two weeks of daily bars, the oldest days empty where the history runs out">
</p>

## What is it?

A custom card that answers how long something was in a state, day by day, such as how long the TV played, how long the
desk was up, how long the heat pump defrosted or the car charged. You choose an entity and the states to count. The card shows
today's time in each state, today's timeline from midnight, and a stacked bar per day over the last 14, 30, 60 or 90
days, with each state's daily average.

It works with any entity that has states, from a switch or a binary sensor to a media player, a climate entity's
`hvac_action` as a template sensor, or a template sensor of your own that combines several things into one state. It
needs nothing but the entity to start with, as the days come from Home Assistant's own history. To keep days for longer
than the history keeps them, give a state a [counter](#counters).

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for State time card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/state-time-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/state-time-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `rows` and `height`, which are set in YAML.

| Name                | Type    | Description                                                                                                    | Default             |
| ------------------- | ------- | -------------------------------------------------------------------------------------------------------------- | ------------------- |
| `layout`            | string  | `full` or `line`, see [Layouts](#layouts)                                                                      | `full`              |
| `entity`            | string  | The entity whose states are counted                                                                            | required            |
| `states`            | list    | The states to count, each a state as Home Assistant stores it, such as `on` or `playing`, or an object (below) | required            |
| `title`             | string  | The card's title. A space hides it                                                                             | the entity's name   |
| `icon`              | string  | The icon beside the title, and the line's icon. `""` is no icon                                                | `mdi:timer-outline` |
| `hide`              | list    | The parts of the full layout left out, any of `figures`, `timeline` and `chart`                                | none                |
| `figures`           | string  | The day's figures as `tiles` or a `list`                                                                       | `tiles`             |
| `show_share`        | boolean | Shows each state's share of the time counted that day                                                          | true                |
| `show_average`      | boolean | Shows each state's daily average over the range                                                                | true                |
| `day_arrows`        | boolean | Arrows beside the date that step through the days, while the day's figures are shown                           | false               |
| `days`              | number  | The range the bars open at, 14, 30, 60 or 90 days. The pills on the card switch between them                   | `14`                |
| `tap_action`        | object  | What tapping a figure or the line does, as for Home Assistant's own cards                                      | `action: more-info` |
| `hold_action`       | object  | What holding them does                                                                                         | none                |
| `double_tap_action` | object  | What a double tap does                                                                                         | none                |

A tap on the line acts on the entity. A tap on a state's figure acts on its counter, or on the entity when the state has
none. A tap on a bar shows its day instead.

### Options set in YAML only

| Name     | Type   | Description                                                                                                   | Default                           |
| -------- | ------ | ------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `rows`   | number | The card's height in rows of a sections view, where there is no layout tab, such as a masonry view or a stack | by the parts, see [Sizes](#sizes) |
| `height` | number | The card's height in pixels, for a dashboard fitted by the pixel such as a kiosk. Not in the line layout      |                                   |

A state written as an object takes these:

| Name      | Type   | Description                                                                                            | Default                              |
| --------- | ------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| `state`   | string | The state as Home Assistant stores it                                                                  | required                             |
| `name`    | string | The name shown for it                                                                                  | the state as Home Assistant shows it |
| `color`   | string | Any CSS colour                                                                                         | a colour from the theme              |
| `counter` | string | A History Stats sensor for this state, whose statistics keep its days for good ([counters](#counters)) |                                      |

## What it shows

- **The day's figures:** today's time in each state, or the chosen day's (below), the largest first. As tiles, each
  is filled from the bottom as high as its share of the day, with the time, the daily average and the share. As a
  list, a row a state. The tiles come in lines of three, with twos for the rest, so seven states are 3+2+2.
- **The day's timeline** from midnight to now, or the chosen day's, each counted state in its colour. Time in a state not
  counted, or with no data, is hatched. Hovering over a stretch shows its state and times.
- **A bar per day** over the range chosen with the pills, the states stacked, with a line every four hours and the
  states' legend in the chart's corner while it fits. Hovering over a bar shows the day's time in each state. A day
  before the history starts has no bar.

The average is over the range's days, today left out as it isn't over yet. Clicking a bar shows its day in the figures
and the timeline instead of today, its date in the primary colour, and marks the bar. Clicking it again, or today's
bar, goes back to today, and so does changing the range or the day changing at midnight. With `day_arrows`, the arrows
beside the date step a day at a time, as far back as the range. A day the recorder has dropped from its history still
shows its time from a counter, but its timeline has nothing to draw, and a day it kept part of draws that part.

Days are Home Assistant's own, in its time zone, whatever time zone the browser is in.

### Layouts

- **`full`** shows the header, the day's figures, the day's timeline and the chart. Each of the three parts can be
  left out with `hide`.
- **`line`** is one row: the first state's time today with its name, the title and that state's share under it, and
  today's timeline at the right.

<p>
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/line-light.png#gh-light-mode-only" width="510" alt="The desk as one row, 4 h 05 min standing today, 53 percent of the desk's time, with today's timeline at the right">
<img src="https://raw.githubusercontent.com/jesmak/state-time-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="510" alt="The desk as one row, 4 h 05 min standing today, 53 percent of the desk's time, with today's timeline at the right">
</p>

## Counters

Without a counter, the card reads a state's days from the entity's history, which Home Assistant's recorder keeps for
10 days by default (`purge_keep_days`). Days older than that have no bar. Long-term statistics, which the recorder keeps
for good, are made only for sensors with numbers, so a state's time needs a sensor that counts it. History Stats does:

1. Open Settings › Devices & services › Helpers, choose Create helper and then History Stats
2. Give it a name, choose the entity, and keep the type as time
3. Choose the state it counts
4. Set the start to `{{ today_at() }}` and the end to `{{ now() }}`, and leave the duration empty
5. In the card's editor, choose the new sensor as the state's counter

Make one for each state that should keep its days. The counter counts from the day it is made. Until it has every day
of the range, the card fills the days it doesn't have from the entity's history, as far as that reaches.

A state whose counter Home Assistant doesn't have is marked with an info button that shows the counter's ID, and its days
come from the history alone.

A counter must start at midnight, as above, since the card reads each day's total as the counter's highest value
that day.

## Sizes

The card takes a whole section, as under that its tiles have no room for the longest time a day can have. Under 400
pixels its padding narrows. The tiles' figures get smaller where three of them share a narrow card, but a time is never
cut short.

Its height is in whole rows of a sections view, from the layout tab, or from `rows` where there is none. Without either
the card takes the rows its parts and its number of states need, the same at every width, and the layout tab allows no
fewer than its least. A `height` in pixels holds the card to that height instead, wherever the layout tab doesn't set
its rows, but never lower than its content needs. In a sections view it then takes the whole rows that height rounds up
to.

| States | Tiles and chart | List and chart | Tiles, no chart | List, no chart |
| ------ | --------------- | -------------- | --------------- | -------------- |
| 1      | 6, at least 5   | 5              | 4               | 3              |
| 2 or 3 | 6               | 6, at least 5  | 4               | 3 or 4         |
| 4 to 6 | 8, at least 7   | 6 or 7         | 5               | 4 or 5         |
| 7 to 9 | 9               | 7 or 8         | 7               | 5 or 6         |

The line layout is one row. Given more rows than it needs, the chart grows into the room. A card without the chart
spreads the room between its parts. At 90 days the bars get thin in a narrow card, but every day keeps its own.

## Colours

Each state takes a colour from the theme in turn, first the theme's primary colour, then a muted slate, then its info,
warning, success and error colours. From the seventh state on the same colours come again, striped. The slate can be
changed for every card with the theme variable `state-time-card-second-color`. A state's own `color` wins over all of
them and is never striped.

## Examples

### Screen time

```yaml
type: custom:state-time-card
entity: media_player.living_room_tv
states:
  - playing
  - paused
```

### A switch, counted while on, for 90 days

```yaml
type: custom:state-time-card
entity: switch.game_console
title: Console
days: 90
states:
  - state: "on"
    name: Playing
    counter: sensor.console_on_today
```

### Standing at a desk

A template sensor that is `standing` while the computer's screen is on and the desk is up, `sitting` while it is down,
and `away` while the screen is off:

```jinja
{% set height = states('sensor.desk_height') | float(none) %}
{% if is_state('binary_sensor.screen', 'off') %}away
{% elif height is none %}{{ this.state if this.state in ['standing', 'sitting'] else none }}
{% elif height > 76 %}standing
{% else %}sitting
{% endif %}
```

And the card, with a counter for each state:

```yaml
type: custom:state-time-card
entity: sensor.desk_position
title: Desk
states:
  - state: standing
    name: Standing
    counter: sensor.desk_standing_today
  - state: sitting
    name: Sitting
    counter: sensor.desk_sitting_today
```

## Upgrading from 1.x

A card with `row_step` shows an error that names it until it is removed. The card always ends on whole rows, so it has
nothing in its place.

The share moved into the figures, one for each state, and the line under the timeline that named its hatching is gone,
as a hover over the hatching names it.

The card now has an icon of its own before the title. Set `icon: ""` to leave it out.

The card is at most 12 columns wide, one section. Nothing else needs changing, as a card from 1.x shows every part by
default.

## Data

Everything comes from your own Home Assistant's recorder, the entity's state history and the counters' long-term
statistics. The card sends nothing anywhere.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English. State names come from Home
Assistant, in its language, unless you name them yourself.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/state-time-card.js`, which is the
file the Marketplace installs and is committed to the repository.

| Path                      | What it contains                                                          |
| ------------------------- | ------------------------------------------------------------------------- |
| `src/state-time-card.ts`  | The card itself                                                           |
| `src/editor.ts`           | The visual editor                                                         |
| `src/data.ts`             | Days, the timeline and the daily totals from the history and the counters |
| `src/types.ts`            | The configuration and the states' colours                                 |
| `src/size.ts`             | The card's rows from its parts and its number of states                   |
| `src/actions.ts`          | Tap, hold and double tap                                                  |
| `src/look.ts`             | The look shared with the author's other cards                             |
| `src/editor-parts.ts`     | The editor's parts shared with the author's other cards                   |
| `src/localize/languages/` | The card's texts, one JSON file per language                              |
| `docs/screenshots.json`   | The made-up data the README's screenshots are taken from                  |
| `tests/`                  | Tests, run with vitest                                                    |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/state-time-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/state-time-card?style=for-the-badge
[releases]: https://github.com/jesmak/state-time-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/state-time-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=state-time-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/state-time-card.svg?style=for-the-badge
