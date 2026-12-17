// @ts-nocheck: vendored Little City code (MIT, see vendor/littlecity/LICENSE); checked by its own project, not the hub.
// What scenario files import:  import { scenario } from './';
export { scenario, buildScenario, resolveScenario, scenarioResolveOptions, checkScenario, frameCamera, flatTerrain, cameraName, isScenario } from './scenario';
export type { Scenario, ScenarioDef, CameraSpec, TimeOfDay, SeasonOfYear, WeatherOfDay, BuiltScenario, ResolvedScenario } from './scenario';
export { TownBuilder, TerrainBuilder } from './builder';
export type { BlockOptions, StackOptions } from './builder';
export { createCheck } from './check';
export type { Check, FeatureQuery, ItemQuery, SocketQuery } from './check';
