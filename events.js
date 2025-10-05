function handleMousedown(event){
    switch(event.button){
        case 0:
            readingLMB = true;
            break;
        case 1:
            readingMMB = true;
            break;
        case 2:
            readingRMB = true;
            break;
    }
}

function handleMouseup(event){
    switch(event.button){
        case 0:
            readingLMB = false;
            break;
        case 1:
            readingMMB = false;
            break;
        case 2:
            readingRMB = false;
            break;
    }
}

function handleMousemove(event){
    readingMouseX = event.clientX - canvas.offsetLeft;
    readingMouseY = event.clientY - canvas.offsetTop;
}

function handleKeydown(event){
    let code = event.keyCode;
    readingKey[code] = true;
}

function handleKeyup(event){
    let code = event.keyCode;
    readingKey[code] = false;
}

function handleWheel(event){
    if(menuScreen) return;
    
    let minZoomX = (canvas.width - 2 * MAXIMUM_X_PADDING * canvas.width) / gridWidth;
    let minZoomY = (canvas.height - 2 * MAXIMUM_Y_PADDING * canvas.height) / gridHeight;
    let minZoom = minZoomX;
    if(minZoomY < minZoom) minZoom = minZoomY;
    
    let prevzoom = zoom;
    zoom *= 0.999 ** event.deltaY;
    cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
    cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);

    if (zoom > 200.0) {
        prevzoom = zoom;
        zoom = 200.0;
        cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
        cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);
    }

    if (zoom < minZoom) {
        prevzoom = zoom;
        zoom = minZoom;
        cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
        cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);
    }
        
    maintainCorner();
}