function imageToUint8Array(img) {
    const imageCanvas = document.getElementById("imageCanvas");
    const imageCtx = imageCanvas.getContext("2d");
    imageCanvas.width = img.width;
    imageCanvas.height = img.height;

    imageCtx.drawImage(img, 0, 0);

    const imageData = imageCtx.getImageData(0, 0, imageCanvas.width, imageCanvas.height);

    return new Uint8Array(imageData.data.buffer);
}

const NUM_FILES = 12;
let image = new Array(NUM_FILES);

let fileNames = [
    "n0.bmp", "n1.bmp", "n2.bmp", "n3.bmp", "n4.bmp", "n5.bmp", "n6.bmp", "n7.bmp", "n8.bmp",
    "mine.bmp", "flag.bmp", "square.bmp"
];
let fileIDs = [
    "n0", "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8",
    "mine", "flag", "square"
];

function setup(){

    for(let i=0;i<NUM_FILES;i++){
        image[i] = imageToUint8Array(document.getElementById(fileIDs[i]));
    }

    timePrev = Date.now();
    timeCurr = timePrev;
    window.addEventListener("mousedown", handleMousedown, false);
    window.addEventListener("mouseup", handleMouseup, false);
    window.addEventListener("mousemove", handleMousemove, false);
    window.addEventListener("keydown", handleKeydown, false);
    window.addEventListener("keyup", handleKeyup, false);
    window.addEventListener("wheel", handleWheel, false);
}

function main(){
    setup();
    
    window.requestAnimationFrame(draw);
}

main();