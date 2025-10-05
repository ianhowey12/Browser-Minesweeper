const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth - 5;
canvas.height = window.innerHeight - 5;

// time of this and previous frame
let timePrev = 0;
let timeCurr = 0;

let readingMouseX = 0;
let readingMouseY = 0;
let prevMouseX = 0;
let prevMouseY = 0;
let currMouseX = 0;
let currMouseY = 0;
let zoom = 100.0; // how many screen pixels a space pixel takes up
let cornerX = 0.0; // space location of top left corner of screen
let cornerY = 0.0; // space location of top left corner of screen

let readingLMB = false;
let readingMMB = false;
let readingRMB = false;
let currLMB = false;
let currMMB = false;
let currRMB = false;
let prevLMB = false;
let prevMMB = false;
let prevRMB = false;

let currKey = Array(256, false);
let prevKey = Array(256, false);
let readingKey = Array(256, false);

const NUM_KEYBINDS = 6;

let keybinds = [
    82, // reset (r)
    27, // return to menu (escape)
    71, // forfeit (g)
    65, // zoom in (a)
    83, // zoom out (s)
    68 // drag (d)
];

let keybindDescriptions = [
    "reset",
    "menu",
    "forfeit",
    "zoom in",
    "zoom out",
    "drag",
];

const KEYBIND_FONT_SIZE = 15;
const KEYBIND_FONT_COLOR = [40, 0, 0];

const LINE_COLOR = [0, 0, 0];
const BG_COLOR = [0, 0, 0];

const MAXIMUM_X_PADDING = 0.1;
const MAXIMUM_Y_PADDING = 0.1;

const BORDER_COLOR = [150, 150, 150];
const BORDER_COLOR_WON = [0, 255, 192];
const BORDER_COLOR_LOST = [128, 0, 0];
const BORDER_RATIO = 0.05;

const BUTTON_COLOR = [128, 128, 128];
const BUTTON_COLOR_SELECTED = [192, 192, 255];
const BUTTON_COLOR_PLAY = [220, 220, 220];
const TITLE_COLOR = [0, 255, 192];
const TEXT_COLOR = [0, 0, 0];
const TEXTBOX_COLOR = [255, 255, 255];
const TEXTBOX_COLOR_SELECTED = [255, 255, 0];

const TIMER_COLOR = [192, 64, 192];

const MIN_TEXT_ENTRY = 1;
const MAX_TEXT_ENTRY = 1000;
const MAX_TEXT_ENTRY_MINES = 1000000;

const BORDER_WIDTH = 0.03;
const IMAGE_WIDTH = 400;
const IMAGE_HEIGHT = 400;

let menuScreen = true;

let selectedTextbox = -1;

let textboxPos = [
    [0.4, 0.15, 0.4, 0.1],
    [0.4, 0.35, 0.4, 0.1],
    [0.4, 0.55, 0.4, 0.1],
    [0.4, 0.75, 0.4, 0.1],
];

let selectionInfo = [
    [8, 8, 12, 1],
    [16, 16, 50, 2],
    [24, 24, 120, 3],
    [32, 32, 250, 4]
];

let selectedMenuButton = 0;
let gridWidth = 8;
let gridHeight = 8;
let numSafe = -1;
let numLives = 1;

let isMine = [];
let isRevealed = [];
let isFlagged = [];

let gameTimerRunning = false;
let gameTimerStart = 0;
let gameTimerEnd = 0;

let gameIsOver = false;
let gameResult = false;


let titlePos = [0.04, 0.1, 0.92, 0.15];
let menuButtonPos = [
    [0.04, 0.3, 0.215, 0.4],
    [0.275, 0.3, 0.215, 0.4],
    [0.51, 0.3, 0.215, 0.4],
    [0.745, 0.3, 0.215, 0.4]
];
let playButtonPos = [0.04, 0.75, 0.92, 0.15];

