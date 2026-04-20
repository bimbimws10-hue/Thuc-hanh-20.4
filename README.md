# Thuchanh20.04
## Thông tin sinh viên
- Họ tên: Lại Ngọc Anh
- Mã SV: 23810310430

## Hướng dẫn chạy app
1. Clone repo này về máy: `git clone https://github.com/bimbimws10-hue/Thuc-hanh-20.4.git`
2. Cài đặt dependencies: `npm install` (hoặc `yarn install`)
3. Chạy app: `npm start` (hoặc `npx expo start` / `react-native run-android`)


## Video Demo
[Nhấn vào đây để xem Video Demo của em] https://drive.google.com/file/d/1PlIwV8rHwm5SyS0brBU5r4Et3i0O7NyX/view?usp=sharing


## Hình ảnh Demo
![alt text](MSSV_01_login.png)

![alt text](MSSV_02_autologin-1.png) 

![alt text](MSSV_03_logout-1.png) 

![alt text](MSSV_04_addcart-1.png)

![alt text](MSSV_05_cart_reload-1.png) 

![alt text](MSSV_06_cart_update-1.png) 

![alt text](MSSV_07_checkout-1.png) 

![alt text](MSSV_08_orders-1.png) 

![alt text](MSSV_09_orders_reload-1.png)


## Trả lời câu hỏi
      4.1. AsyncStorage hoạt động như thế nào?
AsyncStorage là cơ chế lưu trữ dữ liệu cục bộ trong React Native dưới dạng key–value. Dữ liệu được lưu trực tiếp trên thiết bị của người dùng và tồn tại ngay cả khi ứng dụng đã tắt.
AsyncStorage hoạt động theo cơ chế bất đồng bộ (asynchronous), nghĩa là các thao tác đọc/ghi dữ liệu không làm gián đoạn luồng xử lý chính của ứng dụng. Khi lưu các kiểu dữ liệu phức tạp như object hoặc array, cần chuyển đổi sang chuỗi bằng JSON.stringify() và khi đọc dữ liệu cần dùng JSON.parse() để khôi phục lại cấu trúc ban đầu.

      4.2. Vì sao sử dụng AsyncStorage thay vì biến state?
Biến state (ví dụ useState) chỉ lưu trữ dữ liệu tạm thời trong bộ nhớ (RAM) và sẽ bị mất khi ứng dụng bị đóng hoặc reload.
Trong khi đó, AsyncStorage cho phép lưu trữ dữ liệu lâu dài trên thiết bị, giúp duy trì trạng thái của ứng dụng giữa các lần sử dụng.
Ví dụ:
•	Nếu chỉ dùng state để lưu giỏ hàng, khi người dùng thoát ứng dụng thì dữ liệu sẽ bị mất. 
•	Khi sử dụng AsyncStorage, dữ liệu giỏ hàng vẫn được giữ lại khi mở lại ứng dụng. 
Do đó, AsyncStorage phù hợp với các dữ liệu cần lưu trữ lâu dài như: giỏ hàng, đơn hàng, thông tin đăng nhập.

      4.3. So sánh AsyncStorage và Context API
AsyncStorage và Context API phục vụ các mục đích khác nhau trong ứng dụng:
•	AsyncStorage: 
o	Dùng để lưu trữ dữ liệu lâu dài trên thiết bị 
o	Dữ liệu vẫn tồn tại sau khi tắt ứng dụng 
o	Hoạt động bất đồng bộ, tốc độ chậm hơn do liên quan đến I/O 
•	Context API: 
o	Dùng để quản lý và chia sẻ state trong toàn bộ ứng dụng 
o	Dữ liệu chỉ tồn tại khi ứng dụng đang chạy 
o	Truy xuất nhanh do lưu trong bộ nhớ 
Trong thực tế, hai công nghệ này thường được kết hợp với nhau:
•	Context API quản lý state để cập nhật giao diện theo thời gian thực 
•	AsyncStorage dùng để lưu trữ dữ liệu lâu dài 
Cách tiếp cận này giúp đảm bảo vừa có hiệu năng tốt, vừa duy trì được dữ liệu giữa các lần sử dụng ứng dụng.