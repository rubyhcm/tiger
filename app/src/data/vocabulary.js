const legacyVocabulary = [
  { id: 1, word: 'apple', translation: 'quả táo', emoji: '🍎', category: 'Trái cây' },
  { id: 2, word: 'cat', translation: 'con mèo', emoji: '🐱', category: 'Động vật' },
  { id: 3, word: 'dog', translation: 'con chó', emoji: '🐶', category: 'Động vật' },
  { id: 4, word: 'book', translation: 'quyển sách', emoji: '📚', category: 'Đồ vật' },
  { id: 5, word: 'sun', translation: 'mặt trời', emoji: '☀️', category: 'Thiên nhiên' },
  { id: 6, word: 'moon', translation: 'mặt trăng', emoji: '🌙', category: 'Thiên nhiên' },
  { id: 7, word: 'car', translation: 'xe ô tô', emoji: '🚗', category: 'Phương tiện' },
  { id: 8, word: 'ball', translation: 'quả bóng', emoji: '⚽', category: 'Đồ chơi' },
  { id: 9, word: 'flower', translation: 'bông hoa', emoji: '🌸', category: 'Thiên nhiên' },
  { id: 10, word: 'house', translation: 'ngôi nhà', emoji: '🏠', category: 'Đồ vật' },
  { id: 11, word: 'tree', translation: 'cây', emoji: '🌳', category: 'Thiên nhiên' },
  { id: 12, word: 'bird', translation: 'con chim', emoji: '🐦', category: 'Động vật' },
  { id: 13, word: 'fish', translation: 'con cá', emoji: '🐟', category: 'Động vật' },
  { id: 14, word: 'star', translation: 'ngôi sao', emoji: '⭐', category: 'Thiên nhiên' },
  { id: 15, word: 'heart', translation: 'trái tim', emoji: '❤️', category: 'Hình dạng' },
  { id: 16, word: 'banana', translation: 'quả chuối', emoji: '🍌', category: 'Trái cây' },
  { id: 17, word: 'orange', translation: 'quả cam', emoji: '🍊', category: 'Trái cây' },
  { id: 18, word: 'milk', translation: 'sữa', emoji: '🥛', category: 'Đồ ăn' },
  { id: 19, word: 'egg', translation: 'quả trứng', emoji: '🥚', category: 'Đồ ăn' },
  { id: 20, word: 'cake', translation: 'bánh ngọt', emoji: '🍰', category: 'Đồ ăn' },
]

const categoryWords = [
  ['Trái cây', `
grape|quả nho
watermelon|quả dưa hấu
strawberry|quả dâu tây
pear|quả lê
peach|quả đào
plum|quả mận
cherry|quả anh đào
pineapple|quả dứa
mango|quả xoài
lemon|quả chanh
lime|quả chanh xanh
coconut|quả dừa
papaya|quả đu đủ
kiwi|quả kiwi
avocado|quả bơ
blueberry|quả việt quất
raspberry|quả mâm xôi
blackberry|quả mâm xôi đen
apricot|quả mơ
fig|quả sung
melon|quả dưa
guava|quả ổi
lychee|quả vải
longan|quả nhãn
persimmon|quả hồng
`],
  ['Rau củ', `
carrot|củ cà rốt
potato|củ khoai tây
tomato|quả cà chua
onion|củ hành tây
garlic|củ tỏi
cucumber|quả dưa chuột
lettuce|rau diếp
cabbage|bắp cải
broccoli|súp lơ xanh
cauliflower|súp lơ trắng
spinach|rau bina
corn|bắp ngô
pea|hạt đậu Hà Lan
bean|hạt đậu
pumpkin|quả bí ngô
pepper|quả ớt
radish|củ cải
beet|củ dền
celery|rau cần tây
mushroom|nấm
eggplant|cà tím
zucchini|bí ngòi
sweet potato|khoai lang
ginger|củ gừng
scallion|hành lá
asparagus|măng tây
artichoke|atisô
okra|đậu bắp
turnip|củ cải
kale|cải xoăn
`],
  ['Đồ ăn', `
bread|bánh mì
rice|cơm
noodle|mì
soup|súp
cheese|phô mai
butter|bơ
yogurt|sữa chua
honey|mật ong
sugar|đường
salt|muối
peppercorn|hạt tiêu
meat|thịt
chicken|thịt gà
beef|thịt bò
pork|thịt lợn
sausage|xúc xích
ham|giăm bông
pizza|bánh pizza
sandwich|bánh mì kẹp
hamburger|bánh hamburger
cookie|bánh quy
candy|kẹo
chocolate|sô cô la
ice cream|kem
pancake|bánh kếp
waffle|bánh quế
pie|bánh nướng
donut|bánh vòng
popcorn|bắp rang
salad|rau trộn
fries|khoai tây chiên
porridge|cháo
flour|bột mì
snack|món ăn nhẹ
breakfast|bữa sáng
lunch|bữa trưa
dinner|bữa tối
water|nước
juice|nước ép
tea|trà
lemonade|nước chanh
smoothie|sinh tố
`],
  ['Động vật', `
horse|con ngựa
cow|con bò
pig|con lợn
sheep|con cừu
goat|con dê
duck|con vịt
goose|con ngỗng
chick|gà con
turkey|con gà tây
mouse|con chuột
rat|con chuột cống
rabbit|con thỏ
hamster|chuột hamster
turtle|con rùa
frog|con ếch
snake|con rắn
lizard|con thằn lằn
crocodile|con cá sấu
elephant|con voi
lion|con sư tử
tiger|con hổ
bear|con gấu
monkey|con khỉ
giraffe|con hươu cao cổ
zebra|con ngựa vằn
deer|con hươu
fox|con cáo
wolf|con sói
kangaroo|con chuột túi
panda|gấu trúc
koala|gấu koala
hippo|con hà mã
rhino|con tê giác
camel|con lạc đà
donkey|con lừa
bat|con dơi
whale|cá voi
dolphin|cá heo
shark|cá mập
octopus|bạch tuộc
crab|con cua
lobster|tôm hùm
shrimp|con tôm
seal|hải cẩu
penguin|chim cánh cụt
owl|con cú
eagle|đại bàng
parrot|con vẹt
peacock|con công
hen|gà mái
rooster|gà trống
puppy|chó con
kitten|mèo con
butterfly|con bướm
bee|con ong
ant|con kiến
spider|con nhện
ladybug|bọ rùa
snail|ốc sên
`],
  ['Cơ thể', `
head|đầu
face|khuôn mặt
hair|tóc
eye|mắt
ear|tai
nose|mũi
mouth|miệng
tooth|răng
teeth|răng
tongue|lưỡi
neck|cổ
shoulder|vai
arm|cánh tay
elbow|khuỷu tay
hand|bàn tay
finger|ngón tay
thumb|ngón tay cái
chest|ngực
back|lưng
stomach|bụng
leg|chân
knee|đầu gối
foot|bàn chân
feet|bàn chân
toe|ngón chân
skin|da
bone|xương
liver|gan
blood|máu
brain|não
lip|môi
cheek|má
chin|cằm
eyebrow|lông mày
eyelash|lông mi
`],
  ['Gia đình', `
family|gia đình
mother|mẹ
father|bố
parent|cha mẹ
mom|mẹ
dad|bố
sister|chị/em gái
brother|anh/em trai
baby|em bé
child|đứa trẻ
children|trẻ em
son|con trai
daughter|con gái
grandmother|bà
grandfather|ông
grandma|bà
grandpa|ông
aunt|cô/dì
uncle|chú/bác
cousin|anh chị em họ
wife|vợ
husband|chồng
friend|bạn bè
neighbor|hàng xóm
boy|con trai
girl|con gái
man|người đàn ông
woman|người phụ nữ
person|người
people|mọi người
`],
  ['Đồ vật', `
door|cửa
window|cửa sổ
wall|bức tường
floor|sàn nhà
roof|mái nhà
room|căn phòng
kitchen|nhà bếp
bathroom|phòng tắm
bedroom|phòng ngủ
bed|giường
pillow|cái gối
blanket|chăn
chair|cái ghế
table|cái bàn
desk|bàn học
sofa|ghế sô pha
lamp|đèn bàn
light|đèn
clock|đồng hồ
mirror|gương
cup|cái cốc
glass|cốc thủy tinh
plate|cái đĩa
bowl|cái bát
spoon|cái thìa
fork|cái nĩa
knife|con dao
pot|cái nồi
pan|cái chảo
fridge|tủ lạnh
oven|lò nướng
sink|bồn rửa
towel|khăn tắm
soap|xà phòng
toothbrush|bàn chải đánh răng
comb|cái lược
key|chìa khóa
box|cái hộp
bag|cái túi
bottle|cái chai
basket|cái giỏ
fan|cái quạt
telephone|điện thoại bàn
phone|điện thoại
computer|máy tính
television|ti vi
remote|điều khiển từ xa
camera|máy ảnh
umbrella|cái ô
`],
  ['Trường học', `
school|trường học
classroom|lớp học
teacher|giáo viên
student|học sinh
pupil|học sinh
lesson|bài học
class|lớp học
homework|bài tập về nhà
test|bài kiểm tra
question|câu hỏi
answer|câu trả lời
paper|giấy
notebook|vở
pencil|bút chì
pen|bút mực
crayon|bút sáp màu
marker|bút dạ
eraser|cục tẩy
ruler|thước kẻ
scissors|cái kéo
glue|keo dán
chalk|phấn
board|cái bảng
backpack|ba lô
folder|bìa đựng tài liệu
map|bản đồ
dictionary|từ điển
story|câu chuyện
letter|chữ cái
word|từ
sentence|câu
number|con số
art|mỹ thuật
music|âm nhạc
`],
  ['Quần áo', `
shirt|áo sơ mi
T-shirt|áo phông
pants|quần dài
trousers|quần dài
shorts|quần đùi
skirt|váy
dress|váy liền
coat|áo khoác
jacket|áo khoác
sweater|áo len
hoodie|áo nỉ có mũ
socks|tất
shoes|giày
boots|ủng
sandals|dép xăng-đan
hat|mũ
cap|mũ lưỡi trai
scarf|khăn quàng
gloves|găng tay
belt|thắt lưng
pocket|túi áo
uniform|đồng phục
pajamas|đồ ngủ
swimsuit|đồ bơi
jeans|quần bò
tie|cà vạt
button|cái khuy
zipper|khóa kéo
raincoat|áo mưa
`],
  ['Màu sắc và hình dạng', `
red|màu đỏ
blue|màu xanh dương
yellow|màu vàng
green|màu xanh lá
purple|màu tím
pink|màu hồng
black|màu đen
white|màu trắng
brown|màu nâu
gray|màu xám
grey|màu xám
gold|màu vàng kim
silver|màu bạc
rainbow|cầu vồng
circle|hình tròn
square|hình vuông
triangle|hình tam giác
rectangle|hình chữ nhật
oval|hình bầu dục
diamond|hình thoi
line|đường thẳng
point|điểm
side|cạnh
corner|góc
shape|hình dạng
`],
  ['Thiên nhiên', `
sky|bầu trời
cloud|đám mây
rain|mưa
river|dòng sông
lake|hồ
sea|biển
ocean|đại dương
beach|bãi biển
island|hòn đảo
mountain|ngọn núi
hill|đồi
forest|rừng
woods|khu rừng
grass|cỏ
leaf|chiếc lá
leaves|những chiếc lá
branch|cành cây
root|rễ cây
seed|hạt giống
soil|đất
rock|hòn đá
stone|viên đá
sand|cát
fire|lửa
air|không khí
earth|trái đất
world|thế giới
plant|thực vật
garden|khu vườn
farm|nông trại
field|cánh đồng
desert|sa mạc
waterfall|thác nước
pond|ao
`],
  ['Thời tiết', `
weather|thời tiết
wind|gió
snow|tuyết
ice|băng
storm|cơn bão
thunder|tiếng sấm
lightning|tia chớp
fog|sương mù
rainy|có mưa
sunny|có nắng
cloudy|nhiều mây
windy|có gió
snowy|có tuyết
hot|nóng
cold|lạnh
warm|ấm áp
cool|mát mẻ
temperature|nhiệt độ
season|mùa
`],
  ['Phương tiện', `
bicycle|xe đạp
bike|xe đạp
bus|xe buýt
train|tàu hỏa
airplane|máy bay
plane|máy bay
helicopter|trực thăng
boat|thuyền
ship|tàu thủy
truck|xe tải
taxi|xe taxi
van|xe tải nhỏ
motorcycle|xe máy
scooter|xe tay ga
subway|tàu điện ngầm
tram|xe điện
rocket|tên lửa
tractor|máy kéo
ambulance|xe cứu thương
fire truck|xe cứu hỏa
police car|xe cảnh sát
wheel|bánh xe
road|con đường
street|đường phố
bridge|cây cầu
traffic|giao thông
helmet|mũ bảo hiểm
seat|ghế ngồi
ticket|vé
driver|tài xế
passenger|hành khách
`],
  ['Đồ chơi', `
toy|đồ chơi
doll|búp bê
teddy bear|gấu bông
toy car|ô tô đồ chơi
yo-yo|đồ chơi yo-yo
kite|cái diều
blocks|khối xếp hình
puzzle|trò ghép hình
marble|viên bi
drum|cái trống
guitar|đàn ghi-ta
piano|đàn piano
flute|sáo
violin|đàn vi-ô-lông
game|trò chơi
cards|bộ bài
chess|cờ vua
`],
  ['Thể thao', `
sport|thể thao
soccer|bóng đá
football|bóng đá
basketball|bóng rổ
tennis|quần vợt
baseball|bóng chày
volleyball|bóng chuyền
badminton|cầu lông
golf|gôn
swimming|bơi lội
running|chạy bộ
skating|trượt băng
skiing|trượt tuyết
cycling|đạp xe
boxing|đấm bốc
karate|võ karate
race|cuộc đua
team|đội
player|người chơi
coach|huấn luyện viên
goal|bàn thắng
net|lưới
whistle|cái còi
racket|cái vợt
`],
  ['Địa điểm', `
park|công viên
playground|sân chơi
zoo|sở thú
library|thư viện
hospital|bệnh viện
store|cửa hàng
shop|cửa tiệm
market|chợ
restaurant|nhà hàng
cafe|quán cà phê
bakery|tiệm bánh
bank|ngân hàng
post office|bưu điện
police station|đồn cảnh sát
fire station|trạm cứu hỏa
airport|sân bay
station|nhà ga
museum|bảo tàng
cinema|rạp chiếu phim
theater|nhà hát
church|nhà thờ
hotel|khách sạn
office|văn phòng
city|thành phố
town|thị trấn
village|ngôi làng
country|đất nước
home|nhà
farmhouse|nhà nông trại
`],
  ['Động từ', `
be|thì, là, ở
have|có
do|làm
say|nói
go|đi
come|đến
see|nhìn thấy
look|nhìn
watch|xem
hear|nghe thấy
listen|lắng nghe
speak|nói
talk|trò chuyện
read|đọc
write|viết
draw|vẽ
paint|tô màu
sing|hát
dance|nhảy múa
play|chơi
run|chạy
walk|đi bộ
jump|nhảy
hop|nhảy lò cò
skip|nhảy dây
swim|bơi
fly|bay
climb|leo trèo
ride|cưỡi, đi xe
drive|lái xe
eat|ăn
drink|uống
cook|nấu ăn
bake|nướng bánh
cut|cắt
wash|rửa
clean|lau dọn
brush|chải
open|mở
close|đóng
sit|ngồi
stand|đứng
sleep|ngủ
wake|thức dậy
dream|mơ
smile|mỉm cười
laugh|cười
cry|khóc
help|giúp đỡ
give|đưa, cho
take|lấy
make|làm ra
build|xây dựng
find|tìm thấy
think|suy nghĩ
know|biết
learn|học
teach|dạy
ask|hỏi
call|gọi
buy|mua
sell|bán
bring|mang đến
carry|mang
catch|bắt
throw|ném
kick|đá
push|đẩy
pull|kéo
turn|xoay
begin|bắt đầu
finish|hoàn thành
wait|đợi
live|sống
love|yêu
like|thích
want|muốn
need|cần
`],
  ['Tính từ', `
big|to lớn
small|nhỏ
little|bé nhỏ
tall|cao
short|thấp, ngắn
long|dài
wide|rộng
narrow|hẹp
fast|nhanh
slow|chậm
quick|nhanh chóng
happy|vui vẻ
sad|buồn
angry|tức giận
scared|sợ hãi
afraid|sợ
brave|dũng cảm
kind|tốt bụng
nice|tốt
funny|buồn cười
friendly|thân thiện
shy|nhút nhát
quiet|yên lặng
loud|ồn ào
clever|thông minh
smart|lanh lợi
easy|dễ
hard|khó
new|mới
old|già, cũ
young|trẻ
pretty|xinh đẹp
beautiful|đẹp
ugly|xấu xí
strong|khỏe mạnh
weak|yếu
heavy|nặng
soft|mềm
firm|chắc, cứng
smooth|nhẵn
rough|thô ráp
tidy|gọn gàng
dirty|bẩn
full|đầy
empty|trống rỗng
hungry|đói
thirsty|khát
tired|mệt
sleepy|buồn ngủ
fun|vui
`],
  ['Thời gian', `
time|thời gian
day|ngày
night|đêm
morning|buổi sáng
afternoon|buổi chiều
evening|buổi tối
today|hôm nay
tomorrow|ngày mai
yesterday|hôm qua
week|tuần
month|tháng
year|năm
hour|giờ
minute|phút
second|giây
Monday|thứ Hai
Tuesday|thứ Ba
Wednesday|thứ Tư
Thursday|thứ Năm
Friday|thứ Sáu
Saturday|thứ Bảy
Sunday|Chủ nhật
January|tháng Một
February|tháng Hai
March|tháng Ba
April|tháng Tư
May|tháng Năm
June|tháng Sáu
July|tháng Bảy
August|tháng Tám
September|tháng Chín
October|tháng Mười
November|tháng Mười Một
December|tháng Mười Hai
`],
  ['Từ chỉ vị trí', `
up|lên
down|xuống
in|ở trong
out|ở ngoài
inside|bên trong
outside|bên ngoài
above|ở phía trên
below|ở phía dưới
under|ở dưới
over|ở trên
between|ở giữa
behind|ở phía sau
in front|ở phía trước
near|gần
far|xa
left|bên trái
right|bên phải
here|ở đây
there|ở kia
around|xung quanh
through|xuyên qua
across|băng qua
`],
  ['Nghề nghiệp', `
doctor|bác sĩ
nurse|y tá
dentist|nha sĩ
vet|bác sĩ thú y
farmer|nông dân
chef|đầu bếp
baker|thợ làm bánh
police officer|cảnh sát
firefighter|lính cứu hỏa
pilot|phi công
astronaut|phi hành gia
artist|nghệ sĩ
singer|ca sĩ
dancer|vũ công
actor|diễn viên
writer|nhà văn
author|tác giả
builder|thợ xây
engineer|kỹ sư
scientist|nhà khoa học
gardener|người làm vườn
mechanic|thợ sửa máy
mail carrier|nhân viên đưa thư
shopkeeper|chủ cửa hàng
reporter|phóng viên
photographer|nhiếp ảnh gia
`],
]

const wordEmojiEntries = `
grape|🍇
watermelon|🍉
strawberry|🍓
pear|🍐
peach|🍑
plum|🟣
cherry|🍒
pineapple|🍍
mango|🥭
lemon|🍋
lime|🟢
coconut|🥥
papaya|🥭
kiwi|🥝
avocado|🥑
blueberry|🫐
raspberry|🍓
blackberry|🫐
apricot|🍑
fig|🟣
melon|🍈
guava|🍐
lychee|🥭
longan|🟤
persimmon|🟠
horse|🐴
cow|🐮
pig|🐷
sheep|🐑
goat|🐐
duck|🦆
goose|🪿
chick|🐤
turkey|🦃
mouse|🐭
rat|🐀
rabbit|🐰
hamster|🐹
turtle|🐢
frog|🐸
snake|🐍
lizard|🦎
crocodile|🐊
elephant|🐘
lion|🦁
tiger|🐯
bear|🐻
monkey|🐵
giraffe|🦒
zebra|🦓
deer|🦌
fox|🦊
wolf|🐺
kangaroo|🦘
panda|🐼
koala|🐨
hippo|🦛
rhino|🦏
camel|🐫
donkey|🫏
bat|🦇
whale|🐳
dolphin|🐬
shark|🦈
octopus|🐙
crab|🦀
lobster|🦞
shrimp|🦐
seal|🦭
penguin|🐧
owl|🦉
eagle|🦅
parrot|🦜
peacock|🦚
hen|🐔
rooster|🐓
puppy|🐶
kitten|🐈
butterfly|🦋
bee|🐝
ant|🐜
spider|🕷️
ladybug|🐞
snail|🐌
door|🚪
window|🪟
wall|🧱
floor|🪵
roof|🏠
room|🚪
kitchen|🍳
bathroom|🛁
bedroom|🛏️
bed|🛏️
pillow|🛌
blanket|🧣
chair|🪑
table|🪵
desk|🖥️
sofa|🛋️
lamp|🪔
light|💡
clock|🕰️
mirror|🪞
cup|☕
glass|🥛
plate|🍽️
bowl|🥣
spoon|🥄
fork|🍴
knife|🔪
pot|🫕
pan|🍳
fridge|🧊
oven|♨️
sink|🚰
towel|🧻
soap|🧼
toothbrush|🪥
comb|💇
key|🔑
box|📦
bag|👜
bottle|🍼
basket|🧺
fan|🪭
telephone|☎️
phone|📱
computer|💻
television|📺
remote|🎛️
camera|📷
umbrella|☂️
sky|🌌
cloud|☁️
rain|🌧️
river|🏞️
lake|🛶
sea|🌊
ocean|🌊
beach|🏖️
island|🏝️
mountain|⛰️
hill|🌄
forest|🌲
woods|🌳
grass|🌱
leaf|🍃
leaves|🍂
branch|🌿
root|🪴
seed|🌰
soil|🪱
rock|🪨
stone|🪨
sand|🏖️
fire|🔥
air|💨
earth|🌍
world|🌎
plant|🪴
garden|🪻
farm|🚜
field|🌾
desert|🏜️
waterfall|🌊
pond|🪷
bicycle|🚲
bike|🚲
bus|🚌
train|🚆
airplane|✈️
plane|✈️
helicopter|🚁
boat|🚤
ship|🚢
truck|🚚
taxi|🚕
van|🚐
motorcycle|🏍️
scooter|🛵
subway|🚇
tram|🚊
rocket|🚀
tractor|🚜
ambulance|🚑
fire truck|🚒
police car|🚓
wheel|🛞
road|🛣️
street|🛣️
bridge|🌉
traffic|🚦
helmet|⛑️
seat|💺
ticket|🎫
driver|🧑‍✈️
passenger|🧳
toy|🧸
doll|🪆
teddy bear|🧸
toy car|🚗
yo-yo|🪀
kite|🪁
blocks|🧱
puzzle|🧩
marble|🔮
drum|🥁
guitar|🎸
piano|🎹
flute|🪈
violin|🎻
game|🎮
cards|🃏
chess|♟️
bread|🍞
rice|🍚
noodle|🍜
soup|🥣
cheese|🧀
butter|🧈
yogurt|🥣
honey|🍯
sugar|🍬
salt|🧂
peppercorn|🫙
meat|🥩
chicken|🍗
beef|🥩
pork|🥓
sausage|🌭
ham|🍖
pizza|🍕
sandwich|🥪
hamburger|🍔
cookie|🍪
candy|🍬
chocolate|🍫
ice cream|🍦
pancake|🥞
waffle|🧇
pie|🥧
donut|🍩
popcorn|🍿
salad|🥗
fries|🍟
porridge|🥣
flour|🌾
snack|🍿
breakfast|🍳
lunch|🥪
dinner|🍽️
water|💧
juice|🧃
tea|🍵
lemonade|🍋
smoothie|🥤
carrot|🥕
potato|🥔
tomato|🍅
onion|🧅
garlic|🧄
cucumber|🥒
lettuce|🥬
cabbage|🥬
broccoli|🥦
cauliflower|🥦
spinach|🥬
corn|🌽
pea|🫛
bean|🫘
pumpkin|🎃
pepper|🌶️
radish|🫜
beet|🫜
celery|🥬
mushroom|🍄
eggplant|🍆
zucchini|🥒
sweet potato|🍠
ginger|🫚
scallion|🧅
asparagus|🥬
artichoke|🌱
okra|🌿
turnip|🫜
kale|🥬
head|🗣️
face|😊
hair|💇
eye|👁️
ear|👂
nose|👃
mouth|👄
tooth|🦷
teeth|😁
tongue|👅
neck|🧣
shoulder|💪
arm|💪
elbow|🦾
hand|✋
finger|☝️
thumb|👍
chest|🫁
back|🧍
stomach|🫃
leg|🦵
knee|🦵
foot|🦶
feet|👣
toe|🦶
skin|🩹
bone|🦴
liver|🫀
blood|🩸
brain|🧠
lip|💋
cheek|😊
chin|🧔
eyebrow|🤨
eyelash|👁️
family|👨‍👩‍👧‍👦
mother|👩
father|👨
parent|🧑‍🧒
mom|👩
dad|👨
sister|👧
brother|👦
baby|👶
child|🧒
children|👧
son|👦
daughter|👧
grandmother|👵
grandfather|👴
grandma|👵
grandpa|👴
aunt|👩‍🦱
uncle|👨‍🦱
cousin|🧑‍🤝‍🧑
wife|👰
husband|🤵
friend|🫂
neighbor|🏘️
boy|👦
girl|👧
man|👨
woman|👩
person|🧑
people|👥
school|🏫
classroom|🏫
teacher|👩‍🏫
student|🧑‍🎓
pupil|🧑‍🎓
lesson|📖
class|🧑‍🏫
homework|📝
test|✅
question|❓
answer|💬
paper|📄
notebook|📓
pencil|✏️
pen|🖊️
crayon|🖍️
marker|🖊️
eraser|🧽
ruler|📏
scissors|✂️
glue|🧴
chalk|🖍️
board|🧑‍🏫
backpack|🎒
folder|📁
map|🗺️
dictionary|📚
story|📖
letter|🔤
word|🔠
sentence|📝
number|🔢
art|🎨
music|🎵
shirt|👕
T-shirt|👕
pants|👖
trousers|👖
shorts|🩳
skirt|👗
dress|👗
coat|🧥
jacket|🧥
sweater|🧶
hoodie|🧥
socks|🧦
shoes|👟
boots|🥾
sandals|🩴
hat|🎩
cap|🧢
scarf|🧣
gloves|🧤
belt|👖
pocket|👖
uniform|🥋
pajamas|🛌
swimsuit|🩱
jeans|👖
tie|👔
button|🔘
zipper|🤐
raincoat|🌧️
red|🔴
blue|🔵
yellow|🟡
green|🟢
purple|🟣
pink|🩷
black|⚫
white|⚪
brown|🟤
gray|🔘
grey|🔘
gold|🥇
silver|🥈
rainbow|🌈
circle|⭕
square|🟦
triangle|🔺
rectangle|▭
oval|🥚
diamond|🔷
line|📏
point|📍
side|↔️
corner|📐
shape|🔷
weather|🌤️
wind|💨
snow|❄️
ice|🧊
storm|⛈️
thunder|🌩️
lightning|⚡
fog|🌫️
rainy|🌧️
sunny|☀️
cloudy|☁️
windy|🌬️
snowy|🌨️
hot|🥵
cold|🥶
warm|🌡️
cool|😎
temperature|🌡️
season|🍂
sport|🏅
soccer|⚽
football|🏈
basketball|🏀
tennis|🎾
baseball|⚾
volleyball|🏐
badminton|🏸
golf|⛳
swimming|🏊
running|🏃
skating|⛸️
skiing|🎿
cycling|🚴
boxing|🥊
karate|🥋
race|🏁
team|🤝
player|🏅
coach|🧑‍🏫
goal|🥅
net|🥅
whistle|📣
racket|🎾
park|🏞️
playground|🛝
zoo|🦒
library|📚
hospital|🏥
store|🏬
shop|🛍️
market|🛒
restaurant|🍽️
cafe|☕
bakery|🥐
bank|🏦
post office|📮
police station|🚓
fire station|🚒
airport|🛫
station|🚉
museum|🏛️
cinema|🎬
theater|🎭
church|⛪
hotel|🏨
office|🏢
city|🌆
town|🏘️
village|🏡
country|🌄
home|🏡
farmhouse|🏠
be|🧍
have|🤲
do|✅
say|🗣️
go|🚶
come|🏃
see|👀
look|👁️
watch|📺
hear|👂
listen|🎧
speak|🗣️
talk|💬
read|📖
write|✍️
draw|🖍️
paint|🎨
sing|🎤
dance|💃
play|🎮
run|🏃
walk|🚶
jump|🤸
hop|🐇
skip|🪢
swim|🏊
fly|🪽
climb|🧗
ride|🚲
drive|🚗
eat|🍽️
drink|🥤
cook|🧑‍🍳
bake|🧁
cut|✂️
wash|🧼
clean|🧹
brush|🪥
open|📂
close|📕
sit|🪑
stand|🧍
sleep|😴
wake|⏰
dream|💭
smile|😊
laugh|😂
cry|😢
help|🆘
give|🎁
take|✋
make|🛠️
build|🧱
find|🔎
think|💭
know|🧠
learn|📚
teach|👩‍🏫
ask|❓
call|📞
buy|🛍️
sell|🏷️
bring|📦
carry|🎒
catch|🥅
throw|🤾
kick|⚽
push|👊
pull|🪝
turn|🔄
begin|▶️
finish|🏁
wait|⏳
live|🏡
love|❤️
like|👍
want|🙋
need|🆘
big|🐘
small|🐜
little|🐣
tall|🦒
short|↕️
long|↔️
wide|↔️
narrow|↕️
fast|🏎️
slow|🐢
quick|⚡
happy|😃
sad|😢
angry|😠
scared|😱
afraid|😨
brave|🦸
kind|🤗
nice|😊
funny|🤡
friendly|🫂
shy|🙈
quiet|🤫
loud|📢
clever|🧠
smart|🤓
easy|✅
hard|🪨
new|✨
old|🧓
young|🧒
pretty|🌸
beautiful|💐
ugly|🥴
strong|💪
weak|🪫
heavy|🏋️
soft|🧸
firm|🪵
smooth|🧼
rough|🪨
tidy|🧹
dirty|🧽
full|🫙
empty|🫗
hungry|🍽️
thirsty|🥤
tired|😫
sleepy|😴
fun|🎉
time|🕰️
day|🌞
night|🌙
morning|🌅
afternoon|🌤️
evening|🌆
today|📅
tomorrow|⏭️
yesterday|⏮️
week|🗓️
month|📆
year|🎆
hour|🕐
minute|⏱️
second|⏲️
Monday|📅
Tuesday|📅
Wednesday|📅
Thursday|📅
Friday|📅
Saturday|📅
Sunday|📅
January|⛄
February|💌
March|🌱
April|🌧️
May|🌼
June|☀️
July|🏖️
August|🌻
September|🍎
October|🎃
November|🍂
December|🎄
up|⬆️
down|⬇️
in|📥
out|📤
inside|🏠
outside|🏞️
above|🔝
below|🔻
under|↘️
over|🌉
between|↔️
behind|👈
in front|▶️
near|📍
far|🌌
left|⬅️
right|➡️
here|📌
there|🗺️
around|🔄
through|🚇
across|🌉
doctor|🩺
nurse|🧑‍⚕️
dentist|🦷
vet|🐾
farmer|🧑‍🌾
chef|🧑‍🍳
baker|🥖
police officer|👮
firefighter|🧑‍🚒
pilot|🧑‍✈️
astronaut|🧑‍🚀
artist|🎨
singer|🎤
dancer|💃
actor|🎭
writer|✍️
author|📚
builder|👷
engineer|⚙️
scientist|🔬
gardener|🧑‍🌾
mechanic|🔧
mail carrier|📬
shopkeeper|🏪
reporter|🎙️
photographer|📸
`

const wordEmojis = new Map(
  wordEmojiEntries
    .trim()
    .split('\n')
    .map((entry) => {
      const [word, emoji] = entry.split('|')
      return [word, emoji]
    }),
)

const additionalVocabulary = categoryWords.flatMap(([category, words]) =>
  words
    .trim()
    .split('\n')
    .map((entry) => {
      const [word, translation] = entry.trim().split('|')
      const emoji = wordEmojis.get(word)
      if (!emoji) throw new Error(`Missing vocabulary illustration for "${word}"`)
      return { word, translation, emoji, category }
    }),
)

export const vocabulary = [
  ...legacyVocabulary,
  ...additionalVocabulary.map((entry, index) => ({ id: index + 21, ...entry })),
]

export const vocabularyCategories = [...new Set(vocabulary.map(({ category }) => category))]
