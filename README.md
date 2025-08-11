
<h1 align="center">
  <br>
  <a href="public/logo.png"><img src="public/logo.png" alt="Radar Studio" width="200"></a>
  <br>
  Radar Studio
  <br>
</h1>

<h4 align="center">his is an intuitive and robust tool for the visualization, editing, and export of geospatial data, compatible with virtual control simulation radars like <a href="https://ivao.aero/softdev/software/aurora.asp" target="_blank">AURORA-IVAO</a>.</h4>

<p align="center">
  <a href="https://badge.fury.io/js/flytools-radarstudio">
    <img src="https://badge.fury.io/js/flytools-radarstudio.svg"
         alt="Gitter">
  </a>
  <a href="https://gitter.im/flytools/radarstudio"><img src="https://badges.gitter.im/flytools/radarstudio.svg"></a>
  <a href="https://saythanks.io/to/rodrigosousasim@gmail.com">
      <img src="https://img.shields.io/badge/SayThanks.io-%E2%98%BC-1EAEDB.svg">
  </a>
  <a href="https://www.paypal.me/flytools">
    <img src="https://img.shields.io/badge/$-donate-ff69b4.svg?maxAge=2592000&amp;style=flat">
  </a>
</p>

<p align="center">
  <a href="#key-features">Key Features</a> •
  <a href="#how-to-use">How To Use</a> •
  <a href="#download">Download</a> •
  <a href="#credits">Credits</a> •
  <a href="#related">Related</a> •
  <a href="#license">License</a>
</p>

![screenshot](/public/screencapture.png)

## Key Features

* Live Preview
  - Instantly see how your geospatial data appears on the MAP as you create and edit it.
* Visualization Synchronization
  - As you edit a feature's properties or interact with tools, the map visualization is automatically updated to reflect your changes.
* Structured Geospatial Data
  - Work with a flexible geospatial data model that supports custom properties and specific feature types (points, lines, polygons) for various purposes.
* Versatile File Loading
  - Easily import and visualize GeoTIFF images and KML files.
  - Support for a wide range of geospatial data formats, including .apt, .rwy, .geo, .sid, .str, .airspace, .mva, .tfl, and many others.
* Intuitive Drawing and Editing
  - Draw points, lines, and polygons directly on the map with dedicated tools.
  - Edit the detailed properties of any selected feature through a side panel.
* Advanced Geospatial Tools
  - Distance Measurement: Measure distances and bearings (true and magnetic) in real time.
  - Label Generator: Create custom text labels with full control over position, size, rotation, arrows, and baselines.
* Flexible Export
  - Export your features to various formats, such as VTX FILE, FILLCOLOR, GEO, and a customizable OTHER format.
* Keyboard Shortcuts
  - Speed up your workflow with convenient keyboard shortcuts for operations like importing, exporting, and clearing the workspace.
* Multi- Dimension Experience

## How To Use

You can simply use this online system by accessing: [https://flytools.github.io/radarstudio/](https://flytools.github.io/radarstudio/)

or

To clone and run this application, you'll need [Git](https://git-scm.com) and [Node.js](https://nodejs.org/en/download/) (which comes with [npm](http://npmjs.com)) installed on your computer. From your command line:

```bash
# Clone this repository
$ git clone https://github.com/flytools/radarstudio

# Go into the repository
$ cd radarstudio

# Install dependencies
$ npm install

# Run the app
$ npm run dev
```

> **Note**
> If you're using Linux Bash for Windows, [see this guide](https://www.howtogeek.com/261575/how-to-run-graphical-linux-desktop-applications-from-windows-10s-bash-shell/) or use `node` from the command prompt.


## Download

You can [download](https://github.com/flytools/radarstudio/releases) the latest installable version of **Radar Studio**.


## Credits

This software utilizes the following open-source packages:

* [React](https://react.dev/) - JavaScript library for building user interfaces.
* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/api/) - JavaScript library for interactive maps.
* [@mapbox/mapbox-gl-draw](https://github.com/mapbox/mapbox-gl-draw) - Plugin for Mapbox GL JS that allows drawing and editing features.
* [GeoTIFF.js](https://geotiffjs.github.io/) - Library for reading and writing GeoTIFF files.
* [@turf/turf](https://turfjs.org/) - Library for geospatial operations.
* [Lucide React](https://lucide.dev/icons/) - Icon library.
* [React Toastify](https://fkhadra.github.io/react-toastify/) - Library for toast notifications.
* [js-cookie](https://github.com/js-cookie/js-cookie) - Library for cookie manipulation.
* [uuid](https://www.npmjs.com/package/uuid) - Unique ID generator.
* [@mapbox/togeojson](https://github.com/mapbox/togeojson) - KML to GeoJSON converter.

- [Node.js](https://nodejs.org/)

## Related

[Try Web version of Radar Studio](https://flytools.github.io/radarstudio/)

## Support

If you like this project and think it has helped in any way, consider buying me a coffee!

<a href="https://flytools.com.br/dashboard/donate" target="_blank"><img src="public/bmc-button.png" alt="Buy Me A Coffee" style="height: 41px !important;width: 174px !important;box-shadow: 0px 3px 2px 0px rgba(190, 190, 190, 0.5) !important;-webkit-box-shadow: 0px 3px 2px 0px rgba(190, 190, 190, 0.5) !important;" ></a>

## You may also like...

- [Aurora Editor](https://github.com/flytools/auroraeditor) - A previous app

## License

MIT

---

> [https://flytools.com.br](https://flytools.com.br) &nbsp;&middot;&nbsp;
> GitHub [@flytools](https://github.com/flytools) &nbsp;&middot;&nbsp;
> Discord [@flytools](https://discord.gg/Pjn3J3f4)