# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-21

### Added

- `mcpName` and `server.json` for the official MCP Registry.

### Changed

- Documentation links point to vehicleimagery.com.

### Fixed

- The build no longer fails on the CommonJS output of the command line entry.

## [1.0.0] - 2026-07-20

### Added

- Initial release of the Vehicle Imagery MCP server.
- Eleven tools covering catalog navigation (search, brands, models, years, variants, trims), configuration lookup, image resolution with full transform options, reference data and account info.
- Stdio transport for use with Claude Desktop, Claude Code and any other MCP client.
- API key via the `VI_API_KEY` environment variable or the `--api-key` flag.
- Built on the official vehicleimagery SDK.

[1.0.1]: https://github.com/vehicleimagery/vehicleimagery-mcp/releases/tag/v1.0.1
[1.0.0]: https://github.com/vehicleimagery/vehicleimagery-mcp/releases/tag/v1.0.0
