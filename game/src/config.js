// Gobble Dash — tuning for one run: the turkey sprints from the farmyard
// to the forest, dodging the farmer's traps. Distances are in metres, the
// run ends at ESCAPE_DISTANCE, and every number below is tuned so a narrow
// escape stays fair: the speed grows slowly and the gaps between traps
// never shrink below a jump's worth of road.
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';
export const LIVES = 3;
export const ESCAPE_DISTANCE = 1000;
export const BASE_SPEED = 240;
export const MAX_SPEED = 520;
export const SPEED_PER_METRE = 0.28;
export const CORN_POINTS = 50;
export const DISTANCE_POINTS_PER_METRE = 1;
// Lanes the turkey can run in, as fractions of the playfield height.
export const LANE_COUNT = 3;
// How far a stumble lets the farmer close in, in pixels.
export const FARMER_CATCH_UP = 46;
// Frames of mercy after a hit, during which nothing else can hurt the turkey.
export const MERCY_FRAMES = 90;
