// ========================= 조사 고르기 영역 =========================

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

function isBlank(text) {
    return typeof text !== "string" || text.trim() === "";
}


// ========================= 추천 영역 =========================

class Recommendation {
    #nickname;
    #genre;
    #creator;
    #title;
    #message;

    constructor(nickname, genre, creator, title, message) {
        if (isBlank(nickname)) {
            throw new Error("닉네임을 입력해주세요.");
        }
        if (isBlank(genre)) {
            throw new Error("장르를 입력해주세요.");
        }
        if (isBlank(creator)) {
            throw new Error("가수/작가/제작사를 입력해주세요.");
        }
        if (isBlank(title)) {
            throw new Error("제목을 입력해주세요.");
        }

        this.#nickname = nickname.trim();
        this.#genre = genre.trim();
        this.#creator = creator.trim();
        this.#title = title.trim();

        if (isBlank(message)) {
            this.#message = "";
        }
        else {
            this.#message = message.trim();
        }
    }

    nickname() {
        return this.#nickname;
    }

    creator() {
        return this.#creator;
    }

    title() {
        return this.#title;
    }

    subject() {
        throw new Error("하위 클래스가 subject()를 재정의해야 합니다.");
    }

    describe() {
        let text = this.#nickname + "님은 " + this.subject() + getObjectParticle(this.#title) + " 추천해주셨어요.";

        if (this.#message === "") {
            text += " 장르는 " + this.#genre + "이에요.";
        }
        else {
            text += " 장르는 " + this.#genre + "이며 \"" + this.#message + "\"" + getReasonParticle(this.#message) + " 이유를 적어주셨어요.";
        }
        return text;
    }
}


// ========================= 추천 종류 영역 =========================

class MusicRecommendation extends Recommendation {
    subject() {
        return "소리로 희노애락을 담는 " + this.creator() + "의 노래 「" + this.title() + "」";
    }
}

class BookRecommendation extends Recommendation {
    subject() {
        return "단 두 가지 색으로 시공간을 넘나드는 " + this.creator() + " 작가님의 책 『" + this.title() + "』";
    }
}

class AnimeRecommendation extends Recommendation {
    subject() {
        return "모든 것 하나하나에 이유를 담아 만든 " + this.creator() + "의 애니메이션 『" + this.title() + "』";
    }
}

function createRecommendation(category, input) {
    if (category === "music") {
        return new MusicRecommendation(input.nickname, input.genre, input.creator, input.title, input.message);
    }
    else if (category === "book") {
        return new BookRecommendation(input.nickname, input.genre, input.creator, input.title, input.message);
    }
    else if (category === "anime") {
        return new AnimeRecommendation(input.nickname, input.genre, input.creator, input.title, input.message);
    }
    throw new Error("알 수 없는 추천 종류입니다.");
}


// ========================= 받은 추천 보관함 영역 =========================

class RecommendationBox {
    #items = [];
    #selected = -1;

    add(recommendation) {
        if (!(recommendation instanceof Recommendation)) {
            throw new Error("추천 객체만 담을 수 있습니다.");
        }
        this.#items.push(recommendation);
    }

    count() {
        return this.#items.length;
    }

    snapshot() {
        return Object.freeze(this.#items.slice());
    }

    selectedIndex() {
        return this.#selected;
    }

    select(index) {
        if (!Number.isInteger(index) || index < 0 || index >= this.#items.length) {
            throw new Error("없는 추천은 고를 수 없습니다.");
        }

        if (this.#selected === index) {
            this.#selected = -1;
        }
        else {
            this.#selected = index;
        }
    }
}


// ========================= 화면 표시 영역 =========================

class RecommendationView {
    #msgBox;
    #listBox;
    #detailBox;

    constructor(msgBox, listBox, detailBox) {
        this.#msgBox = msgBox;
        this.#listBox = listBox;
        this.#detailBox = detailBox;
    }

    render(box, service) {
        const items = box.snapshot();
        const selected = box.selectedIndex();

        if (items.length === 0) {
            this.#msgBox.textContent = "아직 받은 추천이 없습니다.";
        }
        else {
            this.#msgBox.textContent = "받은 추천 " + items.length + "개 (닉네임을 누르면 내용이 보여요)";
        }

        this.#listBox.textContent = "";
        for (let i = items.length - 1; i >= 0; i--) {
            const link = document.createElement("a");
            link.href = "#";
            link.textContent = items[i].nickname();

            if (i === selected) {
                link.style.fontWeight = "bold";
                link.style.color = "#0c0ca4";
                link.style.backgroundColor = "#ceceff";
                link.style.padding = "2px 8px";
                link.style.borderRadius = "10px";
            }

            link.addEventListener("click", function (event) {
                event.preventDefault();
                service.select(i);
            });

            this.#listBox.appendChild(link);
            if (i > 0) {
                this.#listBox.appendChild(document.createTextNode(" · "));
            }
        }

        if (selected === -1) {
            this.#detailBox.textContent = "";
        }
        else {
            this.#detailBox.textContent = items[selected].describe();
        }
    }
}


// ========================= 순서 조정 영역 =========================

class RecommendService {
    #box;
    #view;

    constructor(box, view) {
        this.#box = box;
        this.#view = view;
    }

    receive(category, input) {
        const recommendation = createRecommendation(category, input);
        this.#box.add(recommendation);
        this.refresh();
        return recommendation;
    }

    select(index) {
        this.#box.select(index);
        this.refresh();
    }

    refresh() {
        this.#view.render(this.#box, this);
    }
}
