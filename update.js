function maintainCorner(){
    // if there is empty space covering more than MAXIMUM_PADDING (proportion) of one side of the screen, adjust
    if(cornerX < -1 * canvas.width * MAXIMUM_X_PADDING / zoom){
        cornerX = -1 * canvas.width * MAXIMUM_X_PADDING / zoom;
    }
    if(cornerY < -1 * canvas.height * MAXIMUM_Y_PADDING / zoom){
        cornerY = -1 * canvas.height * MAXIMUM_Y_PADDING / zoom;
    }
    if(cornerX > gridWidth - (canvas.width * (1.0 - MAXIMUM_X_PADDING) / zoom)){
        cornerX = gridWidth - (canvas.width * (1.0 - MAXIMUM_X_PADDING) / zoom);
    }
    if(cornerY > gridHeight - (canvas.height * (1.0 - MAXIMUM_Y_PADDING) / zoom)){
        cornerY = gridHeight - (canvas.height * (1.0 - MAXIMUM_Y_PADDING) / zoom);
    }
}
function keyCodeToString(x){

    if(x >= 48 && x <= 57){
        return String.fromCharCode(x); // numbers
    }
    if(x >= 65 && x <= 90){
        return String.fromCharCode(x); // letters
    }

    switch(x){
        case 8: return "BACK";
        case 9: return "TAB";
        case 13: return "ENTER";
        case 16: return "SHIFT";
        case 17: return "CTRL";
        case 18: return "ALT";
        case 20: return "CAPS";
        case 27: return "ESC";
        case 32: return "SPACE";
        case 187: return "=";
        case 189: return "-";
        case 219: return "[";
        case 221: return "]";
        case 220: return "\\";
        case 186: return ";";
        case 222: return "'";
        case 188: return ",";
        case 190: return ".";
        case 191: return "/";
        case 192: return "`";
    }

    return "";
}

function screenToSpaceX(screenX){
    return (screenX / zoom) + cornerX;
}

function screenToSpaceY(screenY){
    return (screenY / zoom) + cornerY;
}

function spaceToScreenX(spaceX){
    return (spaceX - cornerX) * zoom;
}

function spaceToScreenY(spaceY){
    return (spaceY - cornerY) * zoom;
}


function endGame(isWin){
    gameTimerRunning = false;
    gameTimerEnd = Date.now();

    for(let i=0;i<gridHeight;i++){
        for(let j=0;j<gridWidth;j++){
            isRevealed[i][j] = true;
        }
    }

    gameIsOver = true;
    gameResult = isWin;
}

function startGame(){
    menuScreen = false;
    gameIsOver = false;
    numLives = selectionInfo[selectedMenuButton][3];
    gameTimerRunning = false;
    gameTimerStart = Date.now();
    gameTimerEnd = gameTimerStart;

    gridWidth = selectionInfo[selectedMenuButton][0];
    gridHeight = selectionInfo[selectedMenuButton][1];
    if(gridWidth == 0) gridWidth = 1;
    if(gridHeight == 0) gridHeight = 1;

    isMine = [];
    isRevealed = [];
    isFlagged = [];

    for(let i=0;i<gridHeight;i++){
        isMine.push([]);
        isRevealed.push([]);
        isFlagged.push([]);
        for(let j=0;j<gridWidth;j++){
            isMine[i].push(false);
            isRevealed[i].push(false);
            isFlagged[i].push(false);
        }
    }
    
    numSafe = Math.max(0, gridHeight * gridWidth - selectionInfo[selectedMenuButton][2]);

    zoom = canvas.height / gridHeight;
    if(canvas.width / gridWidth < zoom) zoom = canvas.width / gridWidth;
    cornerX = gridWidth * 0.5 - (canvas.width * 0.5 / zoom);
    cornerY = gridHeight * 0.5 - (canvas.height * 0.5 / zoom);
}

function countSurroundingMines(x, y){
    let c = 0;
    if(y > 0){
        if(isMine[y-1][x]) c++;
        if(x > 0){
            if(isMine[y-1][x-1]) c++;
        }
        if(x < gridWidth-1){
            if(isMine[y-1][x+1]) c++;
        }
    }
    if(y < gridHeight-1){
        if(isMine[y+1][x]) c++;
        if(x > 0){
            if(isMine[y+1][x-1]) c++;
        }
        if(x < gridWidth-1){
            if(isMine[y+1][x+1]) c++;
        }
    }
    if(x > 0){
        if(isMine[y][x-1]) c++;
    }
    if(x < gridWidth-1){
        if(isMine[y][x+1]) c++;
    }
    return c;
}

function revealTile(x, y){

    let qx = [x];
    let qy = [y];
    let qPos = 0;

    // recursively reveal surrounding tiles
    while(qPos < qx.length){
        let x = qx[qPos];
        let y = qy[qPos];
        if(!isRevealed[y][x]){
            isRevealed[y][x] = true;

            if(isMine[y][x]){
                numLives--;
                if(numLives <= 0){
                    endGame(false);
                }
                return;
            }
            
            numSafe--;

            if(countSurroundingMines(x, y) == 0){
                if(y > 0){
                    qx.push(x);qy.push(y-1);
                    if(x > 0){
                        qx.push(x-1);qy.push(y-1);
                    }
                    if(x < gridWidth-1){
                        qx.push(x+1);qy.push(y-1);
                    }
                }
                if(y < gridHeight-1){
                    qx.push(x);qy.push(y+1);
                    if(x > 0){
                        qx.push(x-1);qy.push(y+1);
                    }
                    if(x < gridWidth-1){
                        qx.push(x+1);qy.push(y+1);
                    }
                }
                if(x > 0){
                    qx.push(x-1);qy.push(y);
                }
                if(x < gridWidth-1){
                    qx.push(x+1);qy.push(y);
                }
            }
        }

        qPos++;
    }
}

function toggleFlag(x, y){
    if(!isRevealed[y][x]){
        isFlagged[y][x] = !isFlagged[y][x];
    }
}

function updateVarsMenu(){
    if(currKey[32] && !prevKey[32]){
        // start the game
        startGame();
        return;
    }

    if(selectedTextbox > -1){
        // type
        for(let i=48;i<=57;i++){
            if(currKey[i] && !prevKey[i]){
                selectionInfo[selectedMenuButton][selectedTextbox] *= 10;
                selectionInfo[selectedMenuButton][selectedTextbox] += i - 48;
            }
        }
        if(currKey[8] && !prevKey[8]){
            selectionInfo[selectedMenuButton][selectedTextbox] =
            Math.floor(selectionInfo[selectedMenuButton][selectedTextbox] / 10);
        }
        let max = MAX_TEXT_ENTRY;
        if(selectedTextbox == 2) max = MAX_TEXT_ENTRY_MINES;
        if(selectionInfo[selectedMenuButton][selectedTextbox] > max){
            selectionInfo[selectedMenuButton][selectedTextbox] = max;
        }
    }

    let ratio = 1.5;
    let minX = 0;
    let minY = 0;
    let maxX = 0;
    let maxY = 0;
    if(canvas.width >= ratio * canvas.height){
        minY = 0;
        maxY = canvas.height;
        minX = canvas.width * 0.5 - ratio * canvas.height * 0.5;
        maxX = canvas.width * 0.5 + ratio * canvas.height * 0.5;
    }else{
        minX = 0;
        maxX = canvas.width;
        minY = canvas.height * 0.5 - ratio * canvas.width * 0.5;
        maxY = canvas.height * 0.5 + ratio * canvas.width * 0.5;
    }
    let w = maxX - minX;
    let h = maxY - minY;
    
    if(currLMB){
        
        if(!prevLMB){
            if(selectedTextbox > -1){
                if(selectionInfo[selectedMenuButton][selectedTextbox] == 0){
                    selectionInfo[selectedMenuButton][selectedTextbox] = 1;
                }
                let max = MAX_TEXT_ENTRY;
                if(selectedTextbox == 2){
                    max = MAX_TEXT_ENTRY_MINES;
                }
                if(selectionInfo[selectedMenuButton][selectedTextbox] > max){
                    selectionInfo[selectedMenuButton][selectedTextbox] = max;
                }
            }
            
            if(currMouseX >= minX + w * playButtonPos[0] && currMouseX < minX + w * (playButtonPos[0] + playButtonPos[2]) && currMouseY >= minY + h * playButtonPos[1] && currMouseY < minY + h * (playButtonPos[1] + playButtonPos[3])){
                // start the game
                startGame();
            }
            
            for(let i=0;i<4;i++){
                let buttonX = minX + w * menuButtonPos[i][0];
                let buttonW = w * menuButtonPos[i][2];
                let buttonY = minY + h * menuButtonPos[i][1];
                let buttonH = h * menuButtonPos[i][3];
                
                if(currMouseX >= minX + w * menuButtonPos[i][0] && currMouseX < minX + w * (menuButtonPos[i][0] + menuButtonPos[i][2]) && currMouseY >= minY + h * menuButtonPos[i][1] && currMouseY < minY + h * (menuButtonPos[i][1] + menuButtonPos[i][3])){
                    // select button i
                    selectedTextbox = -1;
                    for(let j=0;j<4;j++){
                        let box = [buttonX + textboxPos[j][0] * buttonW, buttonY + textboxPos[j][1] * buttonH, textboxPos[j][2] * buttonW, textboxPos[j][3] * buttonH];

                        if(currMouseX >= box[0] && currMouseX < box[0] + box[2] && currMouseY >= box[1] && currMouseY < box[1] + box[3]){
                            // select textbox j
                            selectedTextbox = j;
                            selectionInfo[i][j] = 0;
                            break;
                        }
                    }
                    selectedMenuButton = i;
                }
            }
        }
    }
}

function updateVarsGrid(){
    let x = Math.floor(screenToSpaceX(currMouseX));
    let y = Math.floor(screenToSpaceY(currMouseY));

    if(currKey[keybinds[0]] && !prevKey[keybinds[0]]){
        // reset
        startGame();
    }

    if(currKey[keybinds[1]] && !prevKey[keybinds[1]]){
        // return to menu
        menuScreen = true;
    }

    if(currKey[keybinds[2]] && !prevKey[keybinds[2]]){
        // forfeit
        endGame(false);
    }
    
    if(currLMB){
    
        if(currKey[keybinds[5]]){
            cornerX -= (currMouseX - prevMouseX) / zoom;
            cornerY -= (currMouseY - prevMouseY) / zoom;

            maintainCorner();
        }else{
        
            if(!prevLMB){
                if(x >= 0 && x < gridWidth && y >= 0 && y < gridHeight){
                    if(!isRevealed[y][x]){
                        if(!gameTimerRunning){
                            gameTimerRunning = true;
                            gameTimerStart = Date.now();

                            // count surrounding tiles
                            let c = 1;
                            if(y == 0 && y == gridHeight - 1){
                                c *= 1;
                            }else if(y == 0 || y == gridHeight - 1){
                                c *= 2;
                            }else{
                                c *= 3;
                            }
                            if(x == 0 && x == gridWidth - 1){
                                c *= 1;
                            }else if(x == 0 || x == gridWidth - 1){
                                c *= 2;
                            }else{
                                c *= 3;
                            }

                            let u = gridWidth * gridHeight - c;
                            
                            if(selectionInfo[selectedMenuButton][2] < u){
                                u = selectionInfo[selectedMenuButton][2];
                            }else{
                                
                            }
                            
                            // randomly select mines
                            let m = 0;
                            while(m < u){
                                let X = Math.floor(Math.random() * gridWidth);
                                let Y = Math.floor(Math.random() * gridHeight);
                                if(X - x >= -1 && X - x <= 1 && Y - y >= -1 && Y - y <= 1) continue;
                                if(isMine[Y][X]) continue;

                                isMine[Y][X] = true;
                                m++;
                            }

                        }
                        revealTile(x, y);
                    }
                }
            }
        }
    }

    if(currRMB){
        if(!prevRMB){
            if(x >= 0 && x < gridWidth && y >= 0 && y < gridHeight){
                toggleFlag(x, y);
            }
        }

        if(x >= 0 && x < gridWidth && y >= 0 && y < gridHeight){
            if(isRevealed[y][x]){
                
                cornerX -= (currMouseX - prevMouseX) / zoom;
                cornerY -= (currMouseY - prevMouseY) / zoom;

                maintainCorner();
            }
        }
    }

    // zooming
    let minZoomX = (canvas.width - 2 * MAXIMUM_X_PADDING * canvas.width) / gridWidth;
    let minZoomY = (canvas.height - 2 * MAXIMUM_Y_PADDING * canvas.height) / gridHeight;
    let minZoom = minZoomX;
    if(minZoomY < minZoom) minZoom = minZoomY;
    if(currKey[keybinds[3]]){
        let prevzoom = zoom;
        zoom *= 1.001 ** (timeCurr - timePrev);
        cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
        cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);

        if (zoom > 200.0) {
            prevzoom = zoom;
            zoom = 200.0;
            cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
            cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);
        }
        
        maintainCorner();
    }
    if(currKey[keybinds[4]]){
        let prevzoom = zoom;
        zoom *= 0.999 ** (timeCurr - timePrev);
        cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
        cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);

        if (zoom < minZoom) {
            prevzoom = zoom;
            zoom = minZoom;
            cornerX = ((currMouseX / prevzoom) + cornerX) - (currMouseX / zoom);
            cornerY = ((currMouseY / prevzoom) + cornerY) - (currMouseY / zoom);
        }
        
        maintainCorner();
    }
}

