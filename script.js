// ========================= 헤더 영역 =========================

function getGreeting(hour) {
    let greeting = "";

    if (hour < 2) {
        greeting = "오늘은 노력 없이 얻는 행운이 기대되는 날이에요. 맞아요, 매일 기도하는 기우제에요.";
    } else if (hour < 4) {
        greeting = "태양빛에 숨어 자던 별들이 빛날 시간이네요, 좋은 새벽입니다.";
    } else if (hour < 6) {
        greeting = "경계의 시간에는 뭘 하기에도 애매하지만 뭐든 할 수 있는 시간이죠.";
    } else if (hour < 9) {
        greeting = "태양이 뜨고, 새들이 바쁘게 날아다니는 아침이에요.";
    } else if (hour < 11) {
        greeting = "이리저리 눈동자를 굴려야 하지만, 침대가 너무 좋을 시각이죠.";
    } else if (hour < 13) {
        greeting = "점심은 맛있고 든든한 걸 먹어야 하지만, 가장 변덕스럽게 먹기 좋아서 고민이죠.";
    } else if (hour < 17) {
        greeting = "세상을 돌아다니기 좋은 시간이지만, 한창 의자에 앉아있을 시간이죠.";
    } else if (hour < 19) {
        greeting = "저녁 식사는 점심보다도 더 제멋대로! 정하는 것도 먹는 것도 마음대로!";
    } else if (hour < 22) {
        greeting = "벌써 달이 뜰 시간이에요. 차오르는 달일까요, 비워지는 달일까요?";
    } else {
        greeting = "잠은 내 마음이에요. 졸린 것도 버티는 것도 스스로 정해야 기분이 좋죠.";
    }
    return greeting;
}

function updateClock() {
    const now = new Date();
    document.getElementById("live-clock").innerHTML = "지금 시간 " + now.toLocaleTimeString();
    document.getElementById("greeting").innerHTML = "\"" + getGreeting(now.getHours()) + "\"";
}

function showStats() {
    const songs = readMusic();
    const bookCount = document.querySelectorAll("#books tbody tr").length;
    const animeCount = document.querySelectorAll("#anime li").length;
    const artistSet = new Set();
    const artistCount = new Map();
    let topArtist = "";
    let topCount = 0;

    for (const song of songs) {
        artistSet.add(song.creator);

        if (artistCount.has(song.creator)) {
            artistCount.set(song.creator, artistCount.get(song.creator) + 1);
        }
        else {
            artistCount.set(song.creator, 1);
        }
    }

    artistCount.forEach(function (count, artist) {
        if (count > topCount) {
            topCount = count;
            topArtist = artist;
        }
    });

    document.getElementById("stats-text").innerHTML = "취향 통계: 노래 " + songs.length + "곡 (아티스트 " + artistSet.size + "팀) · 책 " + bookCount + "권 · 애니메이션 " + animeCount + "편<br>" + "가장 많이 담은 아티스트: " + topArtist + " " + topCount + "곡";
}


// ========================= 음악 영역 =========================

let especiallyOn = false;

function showEspecially() {
    const cells = document.querySelectorAll(".especially");
    const especiallyBtn = document.getElementById("especially-btn");

    for (const cell of cells) {
        if (especiallyOn) {
            cell.style.backgroundColor = "";
        }
        else {
            cell.style.backgroundColor = "transparent";
        }
    }

    if (especiallyOn) {
        especiallyBtn.innerHTML = "최애곡 강조: ON";
    }
    else {
        especiallyBtn.innerHTML = "최애곡 강조: OFF";
    }
}

function toggleEspecially() {
    especiallyOn = !especiallyOn;
    showEspecially();
}


// ========================= 취향 추천받기 영역 =========================

const categoryNames = {
    music: "음악",
    book: "책",
    anime: "애니메이션"
};

function readRecommend() {
    return {
        nickname: document.getElementById("nickname").value.trim(),
        category: categoryNames[document.getElementById("category").value],
        genre: document.getElementById("genre").value.trim(),
        creator: document.getElementById("creator").value.trim(),
        title: document.getElementById("title").value.trim(),
        message: document.getElementById("message").value.trim()
    };
}

function checkRecommend(data) {
    let errorMsg = "";

    if (data.nickname === "") {
        errorMsg = "닉네임을 입력해주세요.";
    }
    else if (data.genre === "") {
        errorMsg = "장르를 입력해주세요.";
    }
    else if (data.creator === "") {
        errorMsg = "가수/작가/제작사를 입력해주세요.";
    }
    else if (data.title === "") {
        errorMsg = "제목을 입력해주세요.";
    }
    else {
        errorMsg = "";
    }
    return errorMsg;
}

function submitRecommend(event) {
    event.preventDefault();

    const data = readRecommend();
    const errorMsg = checkRecommend(data);
    const formMsg = document.getElementById("form-msg");

    if (errorMsg === "") {
        receivedList.push(data);
        showReceived();
        document.getElementById("nickname").value = "";
        document.getElementById("category").value = "music";
        document.getElementById("genre").value = "";
        document.getElementById("creator").value = "";
        document.getElementById("title").value = "";
        document.getElementById("message").value = "";
        document.getElementById("char-count").textContent = "글자 수: 0";
        
        formMsg.textContent = data.nickname + "님, 추천 고맙습니다! 아래 받은 추천에 담아뒀어요.";
        formMsg.style.color = "#0c7a3d";
    }
    else {
        formMsg.textContent = errorMsg;
        formMsg.style.color = "#c33d2f";
    }
}

function updateCharCount() {
    const length = document.getElementById("message").value.length;
    document.getElementById("char-count").textContent = "글자 수: " + length;
}

function resetRecommend() {
    document.getElementById("char-count").textContent = "글자 수: 0";
    document.getElementById("form-msg").textContent = "";
}


// ========================= 받은 추천 영역 =========================

const receivedList = [ ];
let selectedReceived = -1;

function checkBatchim(word) {
    const code = word.slice(-1).charCodeAt(0) - 44032;

    if (code < 0 || code > 11171) {
        return "unknown";
    }
    else if (code % 28 === 0) {
        return "no";
    }
    else {
        return "yes";
    }
}

function getObjectParticle(word) {
    const batchim = checkBatchim(word);

    if (batchim === "unknown") {
        return "을(를)";
    }
    else if (batchim === "no") {
        return "를"; //받침 X
    }
    else {
        return "을"; //받침 O
    }
}

function getReasonParticle(reason) {
    if (checkBatchim(reason) === "yes") {
        return "이라는";
    }
    else {
        return "라는";
    }
}

function makeRecommendText(item) {
    let text = "";
    const particle = getObjectParticle(item.title);

    if (item.category === "책") {
        text = item.nickname + "님은 단 두 가지 색으로 시공간을 넘나드는 " + item.creator + " 작가님의 책 『" + item.title + "』" + particle + " 추천해주셨어요.";
    }
    else if (item.category === "음악") {
        text = item.nickname + "님은 소리로 희노애락을 담는 " + item.creator + "의 노래 「" + item.title + "」" + particle + " 추천해주셨어요.";
    }
    else {
        text = item.nickname + "님은 모든 것 하나하나에 이유를 담아 만든 " + item.creator + "의 애니메이션 『" + item.title + "』" + particle + " 추천해주셨어요.";
    }

    if (item.message === "") {
        text += " 장르는 " + item.genre + "이에요.";
    }
    else {
        text += " 장르는 " + item.genre + "이며 \"" + item.message + "\"" + getReasonParticle(item.message) + " 이유를 적어주셨어요.";
    }
    return text;
}

function showReceived() {
    let listHtml = "";

    const listBox = document.getElementById("received-list");
    const receivedMsg = document.getElementById("received-msg");

    for (let i = receivedList.length - 1; i >= 0; i--) {
        listHtml += "<a href=\"#\" id=\"received-link-" + i + "\">" + receivedList[i].nickname + "</a>";
        if (i > 0) {
            listHtml += " · ";
        }
    }
    listBox.innerHTML = listHtml;

    for (let i = 0; i < receivedList.length; i++) {
        document.getElementById("received-link-" + i).addEventListener("click", function (event) {
            event.preventDefault();
            selectReceived(i);
        });
    }

    if (receivedList.length === 0) {
        receivedMsg.innerHTML = "아직 받은 추천이 없습니다.";
    }
    else {
        receivedMsg.innerHTML = "받은 추천 " + receivedList.length + "개 (닉네임을 누르면 내용이 보여요)";
    }
    showReceivedDetail();
}

function selectReceived(index) {
    if (selectedReceived === index) {
        selectedReceived = -1;
    } else {
        selectedReceived = index;
    }
    showReceivedDetail();
}

function showReceivedDetail() {
    const detailBox = document.getElementById("received-detail");

    for (let i = 0; i < receivedList.length; i++) {
        
        const link = document.getElementById("received-link-" + i);

        if (i === selectedReceived) {
            link.style.fontWeight = "bold";
            link.style.color = "#0c0ca4";
            link.style.backgroundColor = "#ceceff";
            link.style.padding = "2px 8px";
            link.style.borderRadius = "10px";
        }
        else {
            link.style.fontWeight = "";
            link.style.color = "";
            link.style.backgroundColor = "";
            link.style.padding = "";
            link.style.borderRadius = "";
        }
    }

    if (selectedReceived === -1) {
        detailBox.innerHTML = "";
    }
    else {
        detailBox.innerHTML = makeRecommendText(receivedList[selectedReceived]);
    }
}


// ========================= 실험실 영역 =========================

function readMusic() {
    let artist = "";
    const songs = [];
    const rows = document.querySelectorAll("#music tbody tr");

    for (const row of rows) {
        const cells = row.querySelectorAll("td");

        if (cells.length === 2) {
            artist = cells[0].textContent.trim();
        }

        songs.push({ creator: artist, title: cells[cells.length - 1].textContent.trim() });
    }
    return songs;
}

function readBooks() {
    const books = [];
    const rows = document.querySelectorAll("#books tbody tr");

    for (const row of rows) {
        const cells = row.querySelectorAll("td");
        
        books.push({ creator: cells[0].textContent.trim(), title: cells[1].textContent.trim() });
    }
    return books;
}

function readAnime() {
    const animes = [];
    const items = document.querySelectorAll("#anime li");

    for (const item of items) {
        animes.push({ creator: "", title: item.textContent.trim() });
    }
    return animes;
}

function pickToday() {
    let list = [];
    let categoryName = "";

    const categoryNumber = Math.floor(Math.random() * 3);
    const pickBox = document.getElementById("todays-pick");

    if (categoryNumber === 0) {
        list = readMusic();
        categoryName = "음악";
    }
    else if (categoryNumber === 1) {
        list = readBooks();
        categoryName = "책";
    }
    else {
        list = readAnime();
        categoryName = "애니메이션";
    }

    if (list.length === 0) {
        pickBox.innerHTML = categoryName + " 목록이 비어 있어요.";
    }
    else {
        const item = list[Math.floor(Math.random() * list.length)];
        if (item.creator === "") {
            pickBox.innerHTML = "오늘의 추천<br>" + item.title + " (" + categoryName + ")";
        }
        else {
            pickBox.innerHTML = "오늘의 추천<br>" + item.creator + " - " + item.title + " (" + categoryName + ")";
        }
    }
}

const bgColors = ["#f0f0ff", "#f2f7ff", "#f3ffff", "#f1fff5", "#fffff1", "#fff1f1"];
let bgIndex = 0;

function changeBackground() {
    bgIndex = (bgIndex + 1) % bgColors.length;
    document.querySelector("body").style.backgroundColor = bgColors[bgIndex];
}

let mainFontSize = 18;

function changeFontSize(amount) {
    const mainBox = document.querySelector("main");
    mainFontSize = mainFontSize + amount;

    if (mainFontSize > 28) {
        mainFontSize = 28;
    }
    else if (mainFontSize < 14) {
        mainFontSize = 14;
    }
    mainBox.style.fontSize = mainFontSize + "px";
}


// ========================= 말풍선 영역 =========================

let bubbleTimer = null;

function showBubble() {
    document.getElementById("scroll-bubble").style.display = "block";
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hideBubble, 1500);
}

function hideBubble() {
    document.getElementById("scroll-bubble").style.display = "none";
}


// ========================= 실행 영역 =========================

showEspecially();
showStats();
showReceived();

updateClock();
setInterval(updateClock, 1000);

document.getElementById("todays-btn").addEventListener("click", pickToday);
document.getElementById("especially-btn").addEventListener("click", toggleEspecially);
document.getElementById("bg-btn").addEventListener("click", changeBackground);
document.getElementById("font-up-btn").addEventListener("click", () => changeFontSize(2));
document.getElementById("font-down-btn").addEventListener("click", () => changeFontSize(-2));
document.getElementById("recommend-form").addEventListener("submit", submitRecommend);
document.getElementById("message").addEventListener("input", updateCharCount);
document.querySelector(".reset").addEventListener("click", resetRecommend);

window.addEventListener("scroll", showBubble);