2차 과제 - 객체지향 개선

페이지: https://hachaea.github.io/my-love/
확인 사례: https://hachaea.github.io/my-love/tests.html
변경 비교 (개선 전 -> 개선 후): https://github.com/Hachaea/my-love/compare/e37619c922167857b71f45688a219a2f8e7fcf29...main
커밋 순서: 1. 1차 과제 원본 -> 2. JS 기능 추가, 객체지향 개선 전 -> 3. 객체지향 개선


1. 어떤 기능을 왜 개선했는가.

'취향 추천받기' 폼과 '받은 추천' 목록을 개선했습니다.
2번째 커밋의 script.js를 보면, 추천을 {nickname, category, ...} 묶음으로 만들어 전역 배열 receivedList에 바로 넣고 있고,
펼친 번호도 전역 변수 selectedReceived에 들어 있습니다. 빈칸 검사 checkRecommend()도 따로 떨어져 있어서,
부르는 쪽에서 깜빡하면 빈 추천이 그대로 들어가 버릴 수 있었습니다.
가장 큰 문제는 추천 문장을 만드는 makeRecommendText()였습니다. if (category === "책") ... else if ... else로 종류를 나누고 있어서,
새 종류(예를 들면 '게임')를 추가하려면 이 함수를 찾아서 고쳐야 하고, 빠뜨리면 마지막 else(애니메이션 문장)로
아무 오류 없이 넘어가 버립니다. 종류가 하나 늘 때마다 분기도 하나씩 늘어나는 구조였습니다.
그래서 recommend.js를 새로 만들어 추천·보관함·화면·순서 조정을 객체로 나누고, 규칙은 그 상태를 가진 객체 안으로 옮겼습니다.
화면과 동작은 그대로 두고, 규칙을 바꾸거나 종류를 추가할 때 고칠 곳만 한 곳으로 모으는 것이 목표였습니다.


2. 주요 객체는 각각 무엇을 담당하고 어떻게 협력하는가.

역할은 이렇게 나눴습니다.
	Recommendation: 닉네임·장르·작가·제목·이유를 가지고, 빈 칸이면 생성을 거부하며, describe()로 추천 문장을 만듭니다.
	Music/Book/AnimeRecommendation: 종류마다 다른 소개 문구 subject()만 재정의합니다.
	RecommendationBox: 추천 목록과 펼친 번호를 가지고, 담기·고르기·스냅숏 주기를 맡습니다.
	RecommendationView: 보관함을 읽어서 화면에 그리기만 합니다. (보관함은 바꾸지 않음)
	RecommendService: 보관함과 View를 받아서 사용 사례의 순서를 정합니다.
	script.js 실행 영역: 위 객체들을 만들어 연결합니다.

'추천하기'를 눌렀을 때 객체끼리 주고받는 메시지 순서입니다.
	1. submitRecommend -> service.receive(category, 입력)
	2. service -> createRecommendation() -> new BookRecommendation(...) (생성자가 빈칸 검사)
	3. service -> box.add(recommendation)
	4. service -> view.render(box, service) (view는 box.snapshot()과 describe()를 읽어서 그림)
2번에서 빈 칸이 있으면 throw되기 때문에 3, 4번은 아예 실행되지 않습니다.
그래서 보관함과 화면은 그대로 남아 있고, 폼 아래에 이유만 빨간 글씨로 뜹니다.
(닉네임을 누를 때는 view -> service.select(i) -> box.select(i) -> view.render() 순서)


3. 어떤 객체지향 개념을 어디에 적용했는가.

코드는 JavaScript로 작성해서, Java·Python에서 같은 역할을 하는 것을 같이 적었습니다.
	캡슐화와 규칙: 모든 필드를 # 필드로 둠(Java private, Python _title), 생성자 검사(빈칸이면 throw, Java IllegalArgumentException, Python ValueError), 실패 원자성(Box.select(), Service.receive()는 검사 통과 뒤에만 상태 변경), 스냅숏(Box.snapshot(), Java List.copyOf, Python tuple)
	책임과 협력: 책임 분리(Box·View·Service), 생성자 주입과 composition root(Service 생성자, script.js 실행 영역), 그릴 때만 빌려 쓰기(view.render(box, service)), 바꿔 끼우기(tests.html에서 View 대신 RecordingView, duck typing)
	상속: 재정의와 동적 바인딩(subject()), 재정의 강제(JS에 abstract가 없어 부모 subject()가 throw, Python NotImplementedError와 같은 방식), instanceof(Box.add()에서 추천 객체만 받음)


4. 중요한 설계 결정

결정 1. 종류별 if 분기를 하위 클래스 재정의로 바꿨습니다.
추천 문장은 닉네임·조사·장르·이유라는 틀은 같고, 종류마다 '누구의 무엇' 부분만 다릅니다.
그래서 틀은 부모 describe()에 두고, 다른 부분만 subject()로 재정의했습니다.
describe()가 this.subject()를 부르면 실제 객체 클래스의 subject()가 실행됩니다.
종류 문자열("music" 등)은 createRecommendation() 한 곳에서만 확인하고, 모르는 종류는 거부합니다.
덕분에 새 종류는 하위 클래스 1개 + else if 한 줄 + option 한 줄이면 추가되고, Box·View·Service는 손댈 필요가 없습니다. (tests.html 16번)
문구를 담당하는 객체를 필드로 들고 있는 합성 방식도 생각해 봤습니다.
그런데 추천 종류는 한 번 만들면 바뀌지 않고, '음악 추천은 추천이다'라는 관계가 자연스러워서 상속을 골랐습니다.
대신 부모 describe()를 고치면 모든 종류에 영향이 가는 것은 감수해야 합니다.

결정 2. 규칙은 그 상태를 가진 객체가 지키게 했습니다.
빈칸 규칙은 Recommendation 생성자가, 펼침 규칙은 Box.select()가 지킵니다. (없는 번호는 거부, 원래 선택 유지, 같은 번호면 닫힘)
검사를 다 통과해야 저장되기 때문에 잘못된 추천 객체는 처음부터 만들어지지 않고, 보관함은 instanceof 만 확인하면 됩니다.
이전에는 부르는 쪽마다 검사를 기억해야 했는데, 현재는 # 필드라서 메서드를 거치지 않으면 상태를 아예 바꿀 수 없습니다.


5. 실제로 어떤 동작을 확인했는가.

tests.html을 열면 17개 사례가 바로 실행되고, 입력·예상 결과·실제 결과가 표로 나옵니다. 17개 모두 통과했습니다.
아래는 분류별로 하나씩만 옮긴 것입니다. (결과는 '요청 결과 / 요청 뒤 상태' 순서)
	[정상, 기존 동작 유지] 책 추천: 하나 / 소설 / 김초엽 / 지구 끝의 온실 / 따뜻한 SF
		예상: 2번째 커밋과 같은 추천 문장 -> 실제: 같음
	[예외] 닉네임이 공백 3칸인 추천
		예상: 거부(닉네임을 입력해주세요.) / 개수 0, 그리기 0회 -> 실제: 같음
	[상태 유지] 1번을 펼친 채 없는 5번 고르기
		예상: 거부 / 선택 1 -> 실제: 같음
	[확장] 새 GameRecommendation을 정의해서 담고 문장 만들기
		예상: 허용 / 기존 클래스 수정 없이 게임 추천 문장 -> 실제: 같음

리팩터링이라 변경 전후 동작이 같은지도 확인했습니다.
2번째, 3번째 커밋의 index.html에 같은 순서로 입력해 보니 결과가 모두 같았습니다.
	1. 빈 폼 제출 -> 빨간 글씨 "닉네임을 입력해주세요.", 목록 그대로
	2. 정상으로 3개 제출 -> "받은 추천 3개", 목록 "세찌 · 두리 · 하나", 입력칸 비워짐
	3. 닉네임 클릭 -> 굵게 표시되고 추천 문장이 나옴, 다시 클릭 -> 닫힘
	4. 추천을 펼친 채 빈 폼 제출 -> 거부되고 펼친 추천 유지
딱 하나 달라진 점은, 닉네임이나 이유에 '<b>' 같은 태그를 적으면 예전에는 태그로 해석됐는데 지금은 글자 그대로 보인다는 것입니다.
View가 innerHTML 대신 textContent로 그리기 때문에 생긴 차이입니다.


6. 다른 방법과 비교한 이점·비용·한계

	이점: 규칙이 Recommendation과 Box에 모여서, 규칙을 찾으러 여러 함수를 뒤질 필요가 없어졌습니다.
	      새 종류를 추가해도 기존 클래스는 그대로이고, View 대신 RecordingView를 끼우면 화면 없이도 확인할 수 있습니다.
	비용: 파일 1개, 클래스 7개가 늘었습니다. 문장 하나 만드는 데도 객체를 여러 개 거치다 보니,
	      처음 읽을 때는 흐름을 따라가기가 전보다 어려운 것 같습니다.
	한계: 받은 추천은 새로고침하면 사라집니다. 그리고 JS에는 abstract나 interface 검사가 없어서,
	      subject()를 빠뜨리거나 View 메서드 이름을 틀려도 실행해 보기 전까지는 모릅니다.
	      음악·책·애니메이션 표, 오늘의 추천, 통계는 이번 범위가 아니라서 예전 방식 그대로입니다.


7. 실행 방법

	index.html을 브라우저로 열거나 GitHub Pages 주소로 접속하면 됩니다.
	tests.html을 열면 확인 사례 표와 "17개 중 17개 통과"가 나옵니다.
	파일: recommend.js(이번 과제의 객체), script.js(객체 연결과 나머지 기능), index.html, style.css
