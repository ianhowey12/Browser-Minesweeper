function getRGBString(color){
    return "rgb("+color[0]+","+color[1]+","+color[2]+")";
}

function drawMenu(){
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

    for(let i=0;i<4;i++){
        let buttonX = minX + w * menuButtonPos[i][0];
        let buttonW = w * menuButtonPos[i][2];
        let buttonY = minY + h * menuButtonPos[i][1];
        let buttonH = h * menuButtonPos[i][3];

        if(i == selectedMenuButton){
            ctx.fillStyle = getRGBString(BUTTON_COLOR_SELECTED);
        }else{
            ctx.fillStyle = getRGBString(BUTTON_COLOR);
        }

        ctx.fillRect(buttonX, buttonY, buttonW, buttonH);

        for(let j=0;j<4;j++){
            let box = [buttonX + textboxPos[j][0] * buttonW, buttonY + textboxPos[j][1] * buttonH, textboxPos[j][2] * buttonW, textboxPos[j][3] * buttonH];

            if(i == selectedMenuButton && j == selectedTextbox){
                ctx.fillStyle = getRGBString(TEXTBOX_COLOR_SELECTED);
            }else{
                ctx.fillStyle = getRGBString(TEXTBOX_COLOR);
            }
            ctx.fillRect(box[0], box[1], box[2], box[3]);

            let fontSize = Math.floor(box[3] * 0.75);
            ctx.font = "" + fontSize + "px Cambria";
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";

            ctx.fillStyle = getRGBString(TEXT_COLOR);
            let text = ["Width: ", "Height: ", "Mines: ", "Lives: "];
            ctx.fillText(text[j], box[0], box[1] + box[3] * textboxPos[j][0]);
            
            ctx.textAlign = "left";
        
            if(selectionInfo[i][j] != 0){
                ctx.fillText("" + selectionInfo[i][j], box[0], box[1] + box[3] * 0.5);
            }
        }
    }

    ctx.fillStyle = getRGBString(BUTTON_COLOR_PLAY);
    ctx.fillRect(minX + w * playButtonPos[0], minY + h * playButtonPos[1], w * playButtonPos[2], h * playButtonPos[3]);
    
    let fontSize = Math.floor(h * titlePos[3] * 0.6);
    ctx.font = "" + fontSize + "px Cambria";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    ctx.fillStyle = getRGBString(TITLE_COLOR);
    ctx.fillText("Browser Minesweeper", minX + w * (titlePos[0] + titlePos[2] * 0.5), minY + h * (titlePos[1] + titlePos[3] * 0.5));
    

    fontSize = Math.floor(h * playButtonPos[3] * 0.6);
    ctx.font = "" + fontSize + "px Cambria";

    ctx.fillStyle = getRGBString(TEXT_COLOR);
    ctx.fillText("Start (space)", minX + w * (playButtonPos[0] + playButtonPos[2] * 0.5), minY + h * (playButtonPos[1] + playButtonPos[3] * 0.5));
}

function drawGrid(){

    let display = new Array(gridHeight);
    for(let i=0;i<gridHeight;i++){
        display[i] = new Array(gridWidth);
        for(let j=0;j<gridWidth;j++){
            if(isRevealed[i][j]){
                if(isMine[i][j]){
                    display[i][j] = 9;
                }else{
                    display[i][j] = countSurroundingMines(j, i);
                }
            }else{
                if(isFlagged[i][j]){
                    display[i][j] = 10;
                }else{
                    display[i][j] = 11;
                }
            }
        }
    }

    let borderColor = BORDER_COLOR;
    if(gameIsOver){
        if(gameResult){
            borderColor = BORDER_COLOR_WON;
        }else{
            borderColor = BORDER_COLOR_LOST;
        }
    }

    let d = ctx.getImageData(0, 0, canvas.width, canvas.height);

    for (let x = 0; x < d.width; x++) {
        for (let y = 0; y < d.height; y++) {
            let p = (x + y * canvas.width) * 4;
            let spaceX = screenToSpaceX(x);
            let spaceY = screenToSpaceY(y);
            if(spaceX < 0 || spaceX >= gridWidth || spaceY < 0 || spaceY >= gridHeight){
                d.data[p] = BG_COLOR[0]; d.data[p + 1] = BG_COLOR[1]; d.data[p + 2] = BG_COLOR[2];
            }else{
                let tileX = Math.floor(spaceX);
                let tileY = Math.floor(spaceY);
                let X = spaceX - tileX;
                let Y = spaceY - tileY;

                if(zoom > 0.5 / BORDER_WIDTH && (X < BORDER_WIDTH || X >= 1 - BORDER_WIDTH || Y < BORDER_WIDTH || Y >= 1 - BORDER_WIDTH)){
                    d.data[p] = borderColor[0]; d.data[p + 1] = borderColor[1]; d.data[p + 2] = borderColor[2];
                }else{
                    let imageX = Math.floor(X * IMAGE_WIDTH);
                    let imageY = Math.floor(Y * IMAGE_HEIGHT);
                    let px = (imageY * IMAGE_WIDTH + imageX) * 4;

                    let i = display[tileY][tileX];
                    if(i >= 0 && i <= 11){
                        if(px >= 0 && px + 3 < image[i].length){
                            d.data[p] = image[i][px]; d.data[p + 1] = image[i][px + 1]; d.data[p + 2] = image[i][px + 2];
                        }
                    }
                }
            }
        }
    }
    
    ctx.putImageData(d, 0, 0);

    if(gameIsOver){
        let t = gameTimerEnd - gameTimerStart;
        let ms = "" + Math.floor(t / 100) % 10 + "" + Math.floor(t / 10) % 10 + "" + t % 10;
        t = Math.floor(t / 1000);
        let s = "" + Math.floor(t / 10) % 6 + "" + t % 10;
        t = Math.floor(t / 60);
        let m = "" + Math.floor(t / 10) % 6 + "" + t % 10;
        t = Math.floor(t / 60);
        
        let timer = "";
        if(t == 0){
            if(m == "0"){
                if(s == "0"){
                    timer = "0." + ms;
                }else{
                    timer = s + "." + ms;
                }
            }else{
                timer = m + ":" + s + "." + ms;
            }
        }else{
            timer = "" + t + ":" + m + ":" + s + "." + ms;
        }

        let fontSize = 50;
        ctx.font = "" + fontSize + "px Cambria";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";

        ctx.fillStyle = getRGBString(TIMER_COLOR);
        ctx.fillText(timer, 5, 65);
    }

    let fontSize = 50;
    ctx.font = "" + fontSize + "px Cambria";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    ctx.fillStyle = getRGBString(TIMER_COLOR);
    ctx.fillText("Lives: " + numLives, 5, 5);
}

function drawKeybinds(){

    let fontSize = 15;
    ctx.font = "" + fontSize + "px Cambria";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    
    ctx.fillStyle = getRGBString(TIMER_COLOR);
    for(let i=0;i<NUM_KEYBINDS;i++){
        ctx.fillText("" + keyCodeToString(keybinds[i]) + ": " + keybindDescriptions[i], 5, canvas.height - 5 - 20 * (NUM_KEYBINDS - 1 - i));
    }
}

function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    timePrev = timeCurr;
    timeCurr = Date.now();

    if(menuScreen){
        updateVarsMenu();
    }else{
        updateVarsGrid();
    }

    if(numSafe <= 0 && gameTimerRunning){
        endGame(true);
    }

    for(let key=0;key<256;key++){
        prevKey[key] = currKey[key];
        currKey[key] = readingKey[key];
    }
    prevLMB = currLMB;
    prevMMB = currMMB;
    prevRMB = currRMB;
    currLMB = readingLMB;
    currMMB = readingMMB;
    currRMB = readingRMB;
    prevMouseX = currMouseX;
    prevMouseY = currMouseY;
    currMouseX = readingMouseX;
    currMouseY = readingMouseY;
    
    canvas.width = window.innerWidth - 5;
    canvas.height = window.innerHeight - 5;

    ctx.fillStyle = getRGBString(BG_COLOR);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if(menuScreen){
        drawMenu();
    }else{
        drawGrid();
    }

    drawKeybinds();
    
    window.requestAnimationFrame(draw);
}