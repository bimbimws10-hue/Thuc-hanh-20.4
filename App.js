import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { storageService } from './services/storageService';

const Stack = createStackNavigator();
const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const savedCart = await storageService.getCart();
      const savedOrders = await storageService.getOrders();
      setCart(savedCart);
      setOrders(savedOrders);
    };
    loadData();
  }, []);

  // ĐÃ CẬP NHẬT: Cho phép thêm số lượng (amount) tùy chỉnh
  const addToCart = async (product, amount = 1) => {
    const existingItem = cart.find(item => item.id === product.id);
    let newCart;
    if (existingItem) {
      newCart = cart.map(item => item.id === product.id ? { ...item, qty: item.qty + amount } : item);
    } else {
      newCart = [...cart, { ...product, qty: amount }];
    }
    setCart(newCart);
    await storageService.saveCart(newCart);
  };

  const updateQty = async (id, delta) => {
    const newCart = cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return { ...item, qty: newQty > 0 ? newQty : 1 };
      }
      return item;
    });
    setCart(newCart);
    await storageService.saveCart(newCart);
  };

  const removeFromCart = async (id) => {
    const newCart = cart.filter(item => item.id !== id);
    setCart(newCart);
    await storageService.saveCart(newCart);
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    
    // Tạo đối tượng đơn hàng mới với ID và Thời gian chi tiết
    const newOrder = {
      id: "ORD" + Date.now().toString().slice(-6), // Tạo mã đơn hàng ngắn
      date: new Date().toLocaleDateString('vi-VN'), // Ngày (VD: 20/04/2026)
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }), // Giờ (VD: 15:30)
      items: [...cart],
      total: total.toFixed(2)
    };

    const newOrders = [newOrder, ...orders];
    setOrders(newOrders);
    setCart([]); // Xóa giỏ hàng sau khi đặt
    
    // Lưu vào AsyncStorage
    await storageService.saveOrders(newOrders);
    await storageService.saveCart([]);
    
    Alert.alert("Thành công", `Đã đặt hàng lúc ${newOrder.time} ngày ${newOrder.date}`);
  };

  return (
    <AppContext.Provider value={{ cart, orders, addToCart, updateQty, removeFromCart, checkout }}>
      {children}
    </AppContext.Provider>
  );
};
// ==========================================
// 1. MÀN HÌNH SPLASH
// ==========================================
const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const checkLogin = async () => {
      const user = await storageService.getUser();
      setTimeout(() => {
        if (user) {
          navigation.replace('Home'); // Đã login -> vào thẳng Home
        } else {
          navigation.replace('Onboarding'); // Chưa login -> Onboarding
        }
      }, 2000);
    };
    checkLogin();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: '#53B175', justifyContent: 'center', alignItems: 'center' }]}>
      <Image source={require('./assets/logo-white.png')} style={{ width: 200, height: 60, resizeMode: 'contain' }} />
    </View>
  );
};
// ==========================================
// 2. MÀN HÌNH ONBOARDING
// ==========================================
const OnboardingScreen = ({ navigation }) => (
  <View style={styles.container}>
    {/* ẢNH NỀN ÔNG CHÚ GIAO HÀNG */}
    <Image source={require('./assets/onboarding-bg.png')} style={styles.bgImage} />
    <View style={styles.overlay}>
      {/* ẢNH CỦ CÀ RỐT MÀU TRẮNG */}
      <Image 
        source={require('./assets/carrot-white.png')} 
        style={{ width: 45, height: 50, resizeMode: 'contain', marginBottom: 15 }} 
      />
      <Text style={styles.titleWhite}>Welcome{"\n"}to our store</Text>
      <Text style={styles.subtitleWhite}>Get your groceries in as fast as one hour</Text>
      <TouchableOpacity style={styles.buttonMain} onPress={() => navigation.navigate('SignIn')}>
        <Text style={styles.buttonTextWhite}>Get Started</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ==========================================
// 3. MÀN HÌNH SIGN IN (CHỌN MẠNG XÃ HỘI)
// ==========================================
const SignInScreen = ({ navigation }) => (
  <View style={styles.container}>
    {/* ẢNH RAU CỦ TRÊN CÙNG */}
    <Image source={require('./assets/sign_in.png')} style={{ width: '100%', height: 350, resizeMode: 'cover' }} />
    <View style={{ padding: 20 }}>
      <Text style={styles.titleBlack}>Get your groceries{"\n"}with nectar</Text>
      <TouchableOpacity style={styles.inputBox} onPress={() => navigation.navigate('Number')}>
        <Text style={{ fontSize: 24, marginRight: 10 }}>🇧🇩</Text>
        <Text style={{ fontSize: 18 }}>+880</Text>
      </TouchableOpacity>
      <Text style={{ textAlign: 'center', color: '#828282', marginVertical: 20 }}>Or connect with social media</Text>
      <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#5383EC' }]} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.socialBtnText}>G   Continue with Google</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#4A66AC', marginTop: 15 }]} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.socialBtnText}>f    Continue with Facebook</Text>
      </TouchableOpacity>
    </View>
  </View>
);

// ==========================================
// 4. MÀN HÌNH NHẬP SỐ ĐIỆN THOẠI
// ==========================================
const NumberScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ padding: 20, flex: 1 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
      <Text style={[styles.titleBlack, { marginTop: 40 }]}>Enter your mobile number</Text>
      <Text style={styles.label}>Mobile Number</Text>
      <View style={styles.inputBox}>
        <Text style={{ fontSize: 24, marginRight: 10 }}>🇧🇩</Text>
        <TextInput style={styles.inputFlex} placeholder="+880" keyboardType="numeric" autoFocus />
      </View>
      
      {/* NÚT CHUYỂN TRANG: DÙNG ẢNH MŨI TÊN BẠN ĐÃ TẢI */}
      <TouchableOpacity style={styles.fabBtn} onPress={() => navigation.navigate('Verification')}>
        <Image 
          source={require('./assets/arrow-next.png')} 
          style={{ width: 60, height: 550, resizeMode: 'contain' }} 
        />
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

// ==========================================
// 5. MÀN HÌNH VERIFICATION (NHẬP MÃ)
// ==========================================
const VerificationScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ padding: 20, flex: 1 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
      <Text style={[styles.titleBlack, { marginTop: 40 }]}>Enter your 4-digit code</Text>
      <Text style={styles.label}>Code</Text>
      <TextInput style={styles.inputBox} placeholder="- - - -" keyboardType="numeric" autoFocus />
      
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 100, marginBottom: 20 }}>
        <TouchableOpacity><Text style={{ color: '#53B175', fontSize: 16 }}>Resend Code</Text></TouchableOpacity>
        
        {/* NÚT CHUYỂN TRANG: DÙNG ẢNH MŨI TÊN BẠN ĐÃ TẢI */}
        <TouchableOpacity onPress={() => navigation.navigate('Location')}>
           <Image 
            source={require('./assets/arrow-next.png')} 
            style={{ width: 60, height: 60, resizeMode: 'contain' }} 
          />
        </TouchableOpacity>
      </View>
    </View>
  </SafeAreaView>
);

// ==========================================
// 6. MÀN HÌNH LOCATION
// ==========================================
const LocationScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ padding: 20, flex: 1 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
      
      <View style={{ alignItems: 'center', marginTop: 20, marginBottom: 40 }}>
        {/* ẢNH ICON BẢN ĐỒ MAP */}
        <Image 
          source={require('./assets/map-icon.png')} 
          style={{ width: 200, height: 150, resizeMode: 'contain' }} 
        />
        <Text style={[styles.titleBlack, { textAlign: 'center', marginTop: 20 }]}>Select Your Location</Text>
        <Text style={{ textAlign: 'center', color: '#7C7C7C', marginTop: 10 }}>Switch on your location to stay in tune with what's happening in your area</Text>
      </View>

      <Text style={styles.label}>Your Zone</Text>
      <TextInput style={styles.inputBox} value="Banasree" />

      <Text style={[styles.label, { marginTop: 20 }]}>Your Area</Text>
      <TextInput style={styles.inputBox} placeholder="Types of your area" />

      <TouchableOpacity style={[styles.buttonMain, { marginTop: 40 }]} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.buttonTextWhite}>Submit</Text>
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

// ==========================================
// 7. MÀN HÌNH LOG IN
// ==========================================
const LoginScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <ScrollView style={{ padding: 20 }}>
      {/* ẢNH ICON CÀ RỐT MÀU CAM */}
      <Image 
        source={require('./assets/carrot-orange.png')} 
        style={{ width: 45, height: 50, resizeMode: 'contain', alignSelf: 'center', marginTop: 30, marginBottom: 40 }} 
      />
      
      <Text style={styles.titleBlack}>Loging</Text>
      <Text style={styles.subtitleGray}>Enter your emails and password</Text>

      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.inputBox} placeholder="imshuvo97@gmail.com" keyboardType="email-address"/>

      <Text style={styles.label}>Password</Text>
      <View style={[styles.inputBox, { flexDirection: 'row', justifyContent: 'space-between' }]}>
        <TextInput placeholder="••••••••" secureTextEntry={true} style={{flex: 1, fontSize: 18}}/>
        <Text style={{ color: '#7C7C7C' }}>👁️</Text>
      </View>

      <TouchableOpacity style={{ alignSelf: 'flex-end', marginTop: 10, marginBottom: 30 }}>
        <Text style={{ color: '#181725' }}>Forgot Password?</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.buttonMain} 
        onPress={async () => {
          // Lưu user vào storage
          await storageService.saveUser({ username: 'Lại Ngọc Anh', mssv: '23810...' });
          Alert.alert("Thông báo", "Đăng nhập thành công!", [
              { text: "OK", onPress: () => navigation.navigate('Home') }
          ]);
        }}
      >
        <Text style={styles.buttonTextWhite}>Log In</Text>
      </TouchableOpacity>

      <View style={styles.footerRow}>
        <Text>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
          <Text style={{ color: '#53B175', fontWeight: 'bold' }}>Signup</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>
);

// ==========================================
// 8. MÀN HÌNH SIGN UP
// ==========================================
const SignUpScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <ScrollView style={{ padding: 20 }}>
      {/* ẢNH ICON CÀ RỐT MÀU CAM */}
      <Image 
        source={require('./assets/carrot-orange.png')} 
        style={{ width: 45, height: 50, resizeMode: 'contain', alignSelf: 'center', marginTop: 20, marginBottom: 30 }} 
      />
      
      <Text style={styles.titleBlack}>Sign Up</Text>
      <Text style={styles.subtitleGray}>Enter your credentials to continue</Text>

      <Text style={styles.label}>Username</Text>
      <TextInput style={styles.inputBox} placeholder="Afsar Hossen Shuvo" />

      <Text style={styles.label}>Email</Text>
      <View style={[styles.inputBox, { flexDirection: 'row', justifyContent: 'space-between' }]}>
        <TextInput placeholder="imshuvo97@gmail.com" keyboardType="email-address" style={{flex: 1, fontSize: 18}}/>
        <Text style={{ color: '#53B175' }}>✓</Text>
      </View>

      <Text style={styles.label}>Password</Text>
      <View style={[styles.inputBox, { flexDirection: 'row', justifyContent: 'space-between' }]}>
        <TextInput placeholder="••••••••" secureTextEntry={true} style={{flex: 1, fontSize: 18}}/>
        <Text style={{ color: '#7C7C7C' }}>👁️</Text>
      </View>

      <Text style={{ color: '#7C7C7C', marginTop: 10, marginBottom: 30, lineHeight: 22 }}>
        By continuing you agree to our <Text style={{ color: '#53B175' }}>Terms of Service</Text> and <Text style={{ color: '#53B175' }}>Privacy Policy.</Text>
      </Text>

      <TouchableOpacity style={styles.buttonMain} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.buttonTextWhite}>Sign Up</Text>
      </TouchableOpacity>

      <View style={styles.footerRow}>
        <Text>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={{ color: '#53B175', fontWeight: 'bold' }}>Signup</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>
);
// ==========================================
// COMPONENT DÙNG CHUNG: THANH ĐIỀU HƯỚNG DƯỚI (BOTTOM TAB)
// ==========================================
const BottomTabBar = ({ navigation, active }) => (
  <View style={styles.bottomBar}>
    <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Home')}>
      <Image source={require('./assets/shop-icon.png')} style={[styles.tabIcon, { tintColor: active === 'Home' ? '#53B175' : '#181725' }]} />
      <Text style={[styles.tabText, { color: active === 'Home' ? '#53B175' : '#181725' }]}>Shop</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Explore')}>
      <Image source={require('./assets/explore-icon.png')} style={[styles.tabIcon, { tintColor: active === 'Explore' ? '#53B175' : '#181725' }]} />
      <Text style={[styles.tabText, { color: active === 'Explore' ? '#53B175' : '#181725' }]}>Explore</Text>
    </TouchableOpacity>
    {/* ĐÃ THÊM LỆNH CHUYỂN TRANG CHO CART VÀ FAVOURITE */}
    <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Cart')}>
      <Image source={require('./assets/cart-icon.png')} style={[styles.tabIcon, { tintColor: active === 'Cart' ? '#53B175' : '#181725' }]} />
      <Text style={[styles.tabText, { color: active === 'Cart' ? '#53B175' : '#181725' }]}>Cart</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Favourite')}>
      <Image source={require('./assets/fav-icon.png')} style={[styles.tabIcon, { tintColor: active === 'Favourite' ? '#53B175' : '#181725' }]} />
      <Text style={[styles.tabText, { color: active === 'Favourite' ? '#53B175' : '#181725' }]}>Favourite</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Account')}>
      <Image source={require('./assets/account-icon.png')} style={[styles.tabIcon, { tintColor: active === 'Account' ? '#53B175' : '#181725' }]} />
      <Text style={[styles.tabText, { color: active === 'Account' ? '#53B175' : '#181725' }]}>Account</Text>
    </TouchableOpacity>
  </View>
);

// ==========================================
// COMPONENT DÙNG CHUNG: THẺ SẢN PHẨM 
// ==========================================
const ProductCard = ({ title, sub, price, image, onPress, style }) => {
  const { addToCart } = useContext(AppContext);

  return (
    <TouchableOpacity style={[styles.productCard, style]} onPress={onPress}>
      <Image source={image} style={styles.productImg} />
      <Text style={styles.productTitle}>{title}</Text>
      <Text style={styles.productSub}>{sub}</Text>
      <View style={styles.productBottom}>
        <Text style={styles.productPrice}>{price}</Text>
        <TouchableOpacity 
          style={styles.addBtn}
          onPress={() => {
            // Tự động tạo ID từ tên sản phẩm để phân biệt
            const id = title.replace(/\s/g, ''); 
            // Cắt chữ "$" đi để lấy số tính tiền
            const numericPrice = parseFloat(price.replace('$', '')); 
            
            addToCart({ id, title, sub, price: numericPrice, image }, 1);
            Alert.alert("Thành công", `Đã thêm ${title} vào giỏ hàng!`);
          }}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};
// ==========================================
// 9. MÀN HÌNH HOME
// ==========================================
const HomeScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <ScrollView style={{ flex: 1, padding: 20 }}>
      {/* Header */}
      <Image source={require('./assets/carrot-orange.png')} style={{ width: 30, height: 35, resizeMode: 'contain', alignSelf: 'center', marginTop: 10 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 10 }}>
        {/* ICON VỊ TRÍ ĐÃ THAY BẰNG ẢNH CỦA BẠN */}
        <Image source={require('./assets/location-icon.png')} style={styles.locationIcon} />
        <Text style={{ fontSize: 16, color: '#4C4F4D', fontWeight: 'bold', marginLeft: 8 }}>Dhaka, Banassre</Text>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={{ fontSize: 18, marginRight: 10 }}>🔍</Text>
        <TextInput placeholder="Search Store" style={{ flex: 1, fontSize: 16 }} />
      </View>

      {/* Banner */}
      <Image source={require('./assets/banner.png')} style={styles.bannerImg} />

      {/* Exclusive Offer */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Exclusive Offer</Text>
        <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <ProductCard title="Organic Bananas" sub="7pcs, Priceg" price="$4.99" image={require('./assets/banana.png')} onPress={() => navigation.navigate('ProductDetail')} />
        <ProductCard title="Red Apple" sub="1kg, Priceg" price="$4.99" image={require('./assets/apple.png')} onPress={() => navigation.navigate('ProductDetail')} />
      </ScrollView>

      {/* Best Selling */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Best Selling</Text>
        <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <ProductCard title="Bell Pepper Red" sub="1kg, Priceg" price="$4.99" image={require('./assets/pepper.png')} />
        <ProductCard title="Ginger" sub="250gm, Priceg" price="$4.99" image={require('./assets/ginger.png')} />
      </ScrollView>

      {/* BỔ SUNG PHẦN "GROCERIES" NẰM NGANG */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Groceries</Text>
        <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <GroceryCard title="Pulses" image={require('./assets/pulses.png')} color="#FEE8D6" />
        <GroceryCard title="Rice" image={require('./assets/rice.png')} color="#E5F3EA" />
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <ProductCard title="Beef Bone" sub="1kg, Priceg" price="$4.99" image={require('./assets/beef.png')} />
        <ProductCard title="Broiler Chicken" sub="1kg, Priceg" price="$4.99" image={require('./assets/chicken.png')} />
      </ScrollView>

      {/* Đệm trống dưới cùng để cuộn không bị khuất bởi tab bar */}
      <View style={{ height: 20 }}></View>
    </ScrollView>
    
    <BottomTabBar navigation={navigation} active="Home" />
  </SafeAreaView>
);
// ==========================================
// COMPONENT MỚI: THẺ DANH MỤC GROCERIES
// ==========================================
const GroceryCard = ({ title, image, color, onPress }) => (
  <TouchableOpacity style={[styles.groceryCard, { backgroundColor: color }]} onPress={onPress}>
    <Image source={image} style={styles.groceryImg} />
    <Text style={styles.groceryTitle}>{title}</Text>
  </TouchableOpacity>
);
// ==========================================
// 10. MÀN HÌNH EXPLORE
// ==========================================
const ExploreScreen = ({ navigation }) => {
  // Data giả lập cho các danh mục
  const categories = [
    { title: 'Frash Fruits\n& Vegetable', color: '#EEF7F1', img: require('./assets/cat-fruit.png') },
    { title: 'Cooking Oil\n& Ghee', color: '#FEF6ED', img: require('./assets/cat-oil.png') },
    { title: 'Meat & Fish', color: '#FDE8E4', img: require('./assets/cat-meat.png') },
    { title: 'Bakery & Snacks', color: '#F4EBF7', img: require('./assets/cat-bakery.png') },
    { title: 'Dairy & Eggs', color: '#FFF8E5', img: require('./assets/cat-dairy.png') },
    { title: 'Beverages', color: '#EDF7FC', img: require('./assets/cat-beverage.png') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20, flex: 1 }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>Find Products</Text>
        <TouchableOpacity style={styles.searchBox} onPress={() => navigation.navigate('Search')}>
          <Text style={{ fontSize: 18, marginRight: 10 }}>🔍</Text>
          <Text style={{ flex: 1, fontSize: 16, color: '#7C7C7C' }}>Search Store</Text>
        </TouchableOpacity>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {categories.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={[styles.categoryCard, { backgroundColor: item.color, borderColor: item.color }]}
                // Nhấn vào Beverages sẽ chuyển trang
                onPress={() => item.title === 'Beverages' ? navigation.navigate('Beverages') : null}
              >
                <Image source={item.img} style={styles.categoryImg} />
                <Text style={styles.categoryTitle}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
      <BottomTabBar navigation={navigation} active="Explore" />
    </SafeAreaView>
  );
};

// ==========================================
// 11. MÀN HÌNH BEVERAGES
// ==========================================
const BeveragesScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Beverages</Text>
      
      {/* ICON FILTER ĐÃ ĐƯỢC GẮN LỆNH CHUYỂN SANG TRANG FILTERS */}
      <TouchableOpacity onPress={() => navigation.navigate('Filters')}>
        <Image source={require('./assets/filter-icon.png')} style={{ width: 20, height: 20 }} />
      </TouchableOpacity>
    </View>

    <ScrollView style={{ paddingHorizontal: 20 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <ProductCard title="Diet Coke" sub="355ml, Price" price="$1.99" image={require('./assets/diet-coke.png')} onPress={() => navigation.navigate('ProductDetail')} style={{ width: '47%', marginRight: 0 }} />
        <ProductCard title="Sprite Can" sub="325ml, Price" price="$1.50" image={require('./assets/sprite.png')} style={{ width: '47%', marginRight: 0 }} />
        <ProductCard title="Apple & Grape Juice" sub="2L, Price" price="$15.99" image={require('./assets/apple-juice.png')} style={{ width: '47%', marginRight: 0 }}/>
        <ProductCard title="Orenge Juice" sub="2L, Price" price="$15.99" image={require('./assets/orange-juice.png')} style={{ width: '47%', marginRight: 0 }}/>
        <ProductCard title="Coca Cola Can" sub="325ml, Price" price="$4.99" image={require('./assets/coke.png')} style={{ width: '47%', marginRight: 0 }}/>
        <ProductCard title="Pepsi Can" sub="330ml, Price" price="$4.99" image={require('./assets/pepsi.png')} style={{ width: '47%', marginRight: 0 }}/>
      </View>
    </ScrollView>
  </SafeAreaView>
);

// ==========================================
// 12. MÀN HÌNH PRODUCT DETAIL 
// ==========================================
const ProductDetailScreen = ({ navigation }) => {
  const { addToCart } = useContext(AppContext);
  const [qty, setQty] = useState(1); // Biến để đếm số lượng

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.detailHeader}>
         <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
         <TouchableOpacity><Image source={require('./assets/share-icon.png')} style={{ width: 20, height: 20 }} /></TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }}>
        <View style={styles.detailImgContainer}>
          <Image source={require('./assets/apple.png')} style={styles.detailImg} />
        </View>

        <View style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#181725' }}>Naturel Red Apple</Text>
            <Image source={require('./assets/heart.png')} style={{ width: 24, height: 24 }} />
          </View>
          <Text style={{ fontSize: 16, color: '#7C7C7C', marginTop: 5 }}>1kg, Price</Text>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30, marginBottom: 30 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* Nút trừ số lượng (không cho giảm dưới 1) */}
              <TouchableOpacity onPress={() => setQty(qty > 1 ? qty - 1 : 1)}><Text style={styles.qtyBtn}>-</Text></TouchableOpacity>
              <View style={styles.qtyBox}><Text style={{ fontSize: 18, fontWeight: 'bold' }}>{qty}</Text></View>
              {/* Nút cộng số lượng */}
              <TouchableOpacity onPress={() => setQty(qty + 1)}><Text style={[styles.qtyBtn, { color: '#53B175' }]}>+</Text></TouchableOpacity>
            </View>
            {/* Tự động tính tiền = 4.99 * số lượng */}
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#181725' }}>${(4.99 * qty).toFixed(2)}</Text>
          </View>

          <View style={styles.accordion}>
            <Text style={styles.accordionTitle}>Product Detail</Text>
            <Text style={{ fontSize: 18 }}>˅</Text>
          </View>
          <Text style={styles.detailText}>Apples Are Nutritious. Apples May Be Good For Weight Loss. Apples May Be Good For Your Heart. As Part Of A Healthful And Varied Diet.</Text>

          <View style={styles.accordion}>
            <Text style={styles.accordionTitle}>Nutritions</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <View style={{ backgroundColor: '#EBEBEB', padding: 5, borderRadius: 5, marginRight: 10 }}><Text style={{ fontSize: 10 }}>100gr</Text></View>
               <Text style={{ fontSize: 18 }}>›</Text>
            </View>
          </View>

          <View style={styles.accordion}>
            <Text style={styles.accordionTitle}>Review</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <Text style={{ color: '#F3603F', fontSize: 14, letterSpacing: 2, marginRight: 10 }}>★★★★★</Text>
               <Text style={{ fontSize: 18 }}>›</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.buttonMain, { marginTop: 20 }]}
            onPress={() => {
              addToCart({ id: 'NaturelRedApple', title: 'Naturel Red Apple', sub: '1kg, Price', price: 4.99, image: require('./assets/apple.png') }, qty);
              Alert.alert("Thành công", `Đã thêm ${qty} sản phẩm vào giỏ hàng`);
            }}
          >
            <Text style={styles.buttonTextWhite}>Add To Basket</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const CartItem = ({ title, sub, price, image }) => (
  <View style={styles.cartItem}>
    <Image source={image} style={styles.cartImg} />
    <View style={{ flex: 1, marginLeft: 15 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#181725' }}>{title}</Text>
        <TouchableOpacity><Text style={{ fontSize: 16, color: '#B3B3B3', fontWeight: 'bold' }}>✕</Text></TouchableOpacity>
      </View>
      <Text style={{ fontSize: 14, color: '#7C7C7C', marginBottom: 12 }}>{sub}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.qtyBoxSmall}><Text style={styles.qtyBtnSmall}>-</Text></TouchableOpacity>
          <Text style={{ marginHorizontal: 15, fontSize: 16, fontWeight: '600' }}>1</Text>
          <TouchableOpacity style={styles.qtyBoxSmall}><Text style={[styles.qtyBtnSmall, { color: '#53B175' }]}>+</Text></TouchableOpacity>
        </View>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#181725' }}>{price}</Text>
      </View>
    </View>
  </View>
);

const FavItem = ({ title, sub, price, image }) => (
  <View style={styles.favItem}>
    <Image source={image} style={styles.favImg} />
    <View style={{ flex: 1, marginLeft: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#181725' }}>{title}</Text>
        <Text style={{ fontSize: 14, color: '#7C7C7C', marginTop: 5 }}>{sub}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', marginRight: 15, color: '#181725' }}>{price}</Text>
        <Text style={{ fontSize: 20, color: '#181725', fontWeight: 'bold' }}>›</Text>
      </View>
    </View>
  </View>
);

const CheckboxItem = ({ label, isChecked }) => (
  <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
    <View style={[styles.checkbox, isChecked && styles.checkboxActive]}>
      {isChecked && <Text style={{ color: '#fff', fontSize: 14, fontWeight: 'bold' }}>✓</Text>}
    </View>
    <Text style={{ fontSize: 16, color: isChecked ? '#53B175' : '#181725' }}>{label}</Text>
  </TouchableOpacity>
);
// ==========================================
// 13. MÀN HÌNH SEARCH (Đã làm trống lúc mới vào)
// ==========================================
const SearchScreen = ({ navigation }) => {
  const allProducts = [
    { id: '1', title: 'Egg Chicken Red', sub: '4pcs, Price', price: '$1.99', image: require('./assets/egg-red.png') },
    { id: '2', title: 'Egg Chicken White', sub: '180g, Price', price: '$1.50', image: require('./assets/egg-white.png') },
    { id: '3', title: 'Egg Pasta', sub: '30gm, Price', price: '$15.99', image: require('./assets/egg-pasta.png') },
    { id: '4', title: 'Egg Noodles', sub: '2L, Price', price: '$15.99', image: require('./assets/egg-noodles.png') },
    { id: '5', title: 'Mayonnais Eggless', sub: '325ml, Price', price: '$4.99', image: require('./assets/mayo.png') },
    { id: '6', title: 'Naturel Red Apple', sub: '1kg, Price', price: '$4.99', image: require('./assets/apple.png') },
    { id: '7', title: 'Organic Bananas', sub: '7pcs, Price', price: '$4.99', image: require('./assets/banana.png') },
    { id: '8', title: 'Beef Bone', sub: '1kg, Price', price: '$4.99', image: require('./assets/beef.png') },
  ];

  // Đổi từ khóa mặc định thành RỖNG
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    // Nếu ô tìm kiếm trống -> Không hiện sản phẩm nào cả
    if (searchQuery.trim() === '') {
      setFilteredProducts([]);
    } else {
      // Bắt đầu gõ mới bắt đầu lọc
      const results = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(results);
    }
  }, [searchQuery]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <View style={[styles.searchBox, { flex: 1, marginBottom: 0 }]}>
            <Text style={{ fontSize: 18, marginRight: 10 }}>🔍</Text>
            <TextInput 
              placeholder="Search Store"
              value={searchQuery}
              onChangeText={(text) => setSearchQuery(text)}
              style={{ flex: 1, fontSize: 16, fontWeight: 'bold' }} 
              autoFocus={true} // Vừa vào trang là tự động bật bàn phím lên luôn cho xịn
            />
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={{ color: '#B3B3B3', fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Filters')}>
            <Image source={require('./assets/filter-icon.png')} style={{ width: 22, height: 22, marginLeft: 15 }} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            
            {/* KIỂM TRA TRẠNG THÁI ĐỂ HIỂN THỊ */}
            {searchQuery.trim() === '' ? (
              // 1. Lúc mới vào, chưa gõ chữ
              <View style={{ flex: 1, alignItems: 'center', marginTop: 50, width: '100%' }}>
                <Text style={{ color: 'gray', fontSize: 16 }}>Nhập tên sản phẩm để bắt đầu tìm kiếm...</Text>
              </View>

            ) : filteredProducts.length > 0 ? (
              // 2. Khi gõ chữ và CÓ sản phẩm khớp
              filteredProducts.map(item => (
                <ProductCard 
                  key={item.id}
                  title={item.title}
                  sub={item.sub}
                  price={item.price}
                  image={item.image}
                  onPress={() => navigation.navigate('ProductDetail')}
                  style={{ width: '47%', marginRight: 0 }}
                />
              ))

            ) : (
              // 3. Khi gõ chữ nhưng KHÔNG tìm thấy sản phẩm nào
              <View style={{ flex: 1, alignItems: 'center', marginTop: 50, width: '100%' }}>
                <Text style={{ color: 'gray', fontSize: 16 }}>Không tìm thấy "{searchQuery}"</Text>
              </View>
            )}

          </View>
        </ScrollView>
      </View>
      <BottomTabBar navigation={navigation} active="Explore" />
    </SafeAreaView>
  );
};

// ==========================================
// 14. MÀN HÌNH FILTERS
// ==========================================
const FiltersScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()}><Text style={{ fontSize: 24, fontWeight: 'bold', color: '#181725' }}>✕</Text></TouchableOpacity>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Filters</Text>
      <View style={{ width: 24 }} /> {/* Cân bằng khoảng trống */}
    </View>

    <View style={styles.filterContainer}>
      <Text style={styles.filterTitle}>Categories</Text>
      <CheckboxItem label="Eggs" isChecked={true} />
      <CheckboxItem label="Noodles & Pasta" isChecked={false} />
      <CheckboxItem label="Chips & Crisps" isChecked={false} />
      <CheckboxItem label="Fast Food" isChecked={false} />

      <Text style={[styles.filterTitle, { marginTop: 20 }]}>Brand</Text>
      <CheckboxItem label="Individual Collection" isChecked={false} />
      <CheckboxItem label="Cocola" isChecked={true} />
      <CheckboxItem label="Ifad" isChecked={false} />
      <CheckboxItem label="Kazi Farmas" isChecked={false} />

      <TouchableOpacity style={[styles.buttonMain, { marginTop: 'auto', marginBottom: 20 }]} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonTextWhite}>Apply Filter</Text>
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

// ==========================================
// 15. MÀN HÌNH MY CART
// ==========================================
const getProductImage = (title) => {
  const t = title.toLowerCase();
  if (t.includes('apple')) return require('./assets/apple.png');
  if (t.includes('banana')) return require('./assets/banana.png');
  if (t.includes('beef')) return require('./assets/beef.png');
  if (t.includes('chicken')) return require('./assets/chicken.png');
  if (t.includes('pepper')) return require('./assets/pepper.png');
  if (t.includes('ginger')) return require('./assets/ginger.png');
  if (t.includes('sprite')) return require('./assets/sprite.png');
  if (t.includes('diet coke')) return require('./assets/diet-coke.png');
  if (t.includes('coke') || t.includes('coca')) return require('./assets/coke.png');
  if (t.includes('pepsi')) return require('./assets/pepsi.png');
  // Nếu có thêm sp khác bạn có thể thêm ở đây, nếu không thì mặc định là giỏ hàng
  return require('./assets/logo-white.png'); 
};
const CartScreen = ({ navigation }) => {
  const { cart, updateQty, removeFromCart, checkout } = useContext(AppContext);
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2);

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E2E2', alignItems: 'center' }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>My Cart</Text>
      </View>
      <ScrollView style={{ flex: 1, paddingHorizontal: 20 }}>
        {cart.map((item) => (
          <View key={item.id} style={styles.cartItem}>
            <Image source={item.image} style={styles.cartImg} />
            <View style={{ flex: 1, marginLeft: 15 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#181725' }}>{item.title}</Text>
                <TouchableOpacity onPress={() => removeFromCart(item.id)}><Text style={{ fontSize: 16, color: '#B3B3B3', fontWeight: 'bold' }}>✕</Text></TouchableOpacity>
              </View>
              <Text style={{ fontSize: 14, color: '#7C7C7C', marginBottom: 12 }}>{item.sub}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TouchableOpacity style={styles.qtyBoxSmall} onPress={() => updateQty(item.id, -1)}><Text style={styles.qtyBtnSmall}>-</Text></TouchableOpacity>
                  <Text style={{ marginHorizontal: 15, fontSize: 16, fontWeight: '600' }}>{item.qty}</Text>
                  <TouchableOpacity style={styles.qtyBoxSmall} onPress={() => updateQty(item.id, 1)}><Text style={[styles.qtyBtnSmall, { color: '#53B175' }]}>+</Text></TouchableOpacity>
                </View>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#181725' }}>${(item.price * item.qty).toFixed(2)}</Text>
              </View>
            </View>
          </View>
        ))}
        {cart.length > 0 && (
          <TouchableOpacity style={[styles.buttonMain, { marginTop: 20, marginBottom: 30, position: 'relative' }]} onPress={checkout}>
            <Text style={styles.buttonTextWhite}>Go to Checkout</Text>
            <View style={styles.checkoutBadge}><Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>${totalAmount}</Text></View>
          </TouchableOpacity>
        )}
      </ScrollView>
      <BottomTabBar navigation={navigation} active="Cart" />
    </SafeAreaView>
  );
};

// ==========================================
// 16. MÀN HÌNH FAVOURITES
// ==========================================
const FavouriteScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E2E2', alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Favourite</Text>
    </View>

    <ScrollView style={{ flex: 1, paddingHorizontal: 20 }}>
      <FavItem title="Sprite Can" sub="325ml, Price" price="$1.50" image={require('./assets/sprite.png')} />
      <FavItem title="Diet Coke" sub="355ml, Price" price="$1.99" image={require('./assets/diet-coke.png')} />
      <FavItem title="Apple & Grape Juice" sub="2L, Price" price="$15.50" image={require('./assets/apple-juice.png')} />
      <FavItem title="Coca Cola Can" sub="325ml, Price" price="$4.99" image={require('./assets/coke.png')} />
      <FavItem title="Pepsi Can" sub="330ml, Price" price="$4.99" image={require('./assets/pepsi.png')} />

      <TouchableOpacity style={[styles.buttonMain, { marginTop: 20, marginBottom: 30 }]}>
        <Text style={styles.buttonTextWhite}>Add All To Cart</Text>
      </TouchableOpacity>
    </ScrollView>
    <BottomTabBar navigation={navigation} active="Favourite" />
  </SafeAreaView>
);

const OrdersScreen = ({ navigation }) => {
  const { orders } = useContext(AppContext);
  
  return (
    <SafeAreaView style={styles.container}>
       <View style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E2E2', flexDirection: 'row', alignItems: 'center' }}>
         <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>{'<'}</Text></TouchableOpacity>
         <Text style={{ fontSize: 20, fontWeight: 'bold', marginLeft: 20 }}>Lịch sử đơn hàng</Text>
       </View>
       
       <ScrollView style={{ padding: 20 }}>
         {orders.length === 0 ? (
           <Text style={{ textAlign: 'center', marginTop: 50, color: 'gray' }}>Bạn chưa có đơn hàng nào.</Text>
         ) : (
           orders.map(order => (
             <View key={order.id} style={{ padding: 15, borderWidth: 1, borderColor: '#E2E2E2', borderRadius: 15, marginBottom: 15, backgroundColor: '#fdfdfd' }}>
               <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                 <Text style={{ fontWeight: 'bold', color: '#181725' }}>Mã đơn: #{order.id}</Text>
                 {/* HIỂN THỊ THỜI GIAN ĐẶT HÀNG Ở ĐÂY */}
                 <Text style={{ color: '#7C7C7C', fontSize: 12 }}>{order.time} | {order.date}</Text>
               </View>
               
               <View style={{ borderTopWidth: 1, borderTopColor: '#F2F3F2', paddingTop: 10 }}>
                 {order.items.map((item, idx) => (
                   <Text key={idx} style={{ color: '#181725', fontSize: 14, marginBottom: 2 }}>
                     • {item.title} (x{item.qty})
                   </Text>
                 ))}
               </View>
               
               <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, alignItems: 'center' }}>
                 <Text style={{ fontSize: 14, color: '#7C7C7C' }}>Tổng cộng:</Text>
                 <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#53B175' }}>${order.total}</Text>
               </View>
             </View>
           ))
         )}
       </ScrollView>
    </SafeAreaView>
  );
};

const AccountScreen = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={{ padding: 20, alignItems: 'center', flex: 1, justifyContent: 'center' }}>
      <Image source={require('./assets/avt.png')} style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#53B175', marginBottom: 20 }} />
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 40 }}>Lại Ngọc Anh</Text>
      
      <TouchableOpacity style={[styles.buttonMain, { marginBottom: 15, backgroundColor: '#4A66AC' }]} onPress={() => navigation.navigate('Orders')}>
        <Text style={styles.buttonTextWhite}>View Order History</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.buttonMain, { backgroundColor: '#F3603F' }]} onPress={async () => {
        await storageService.removeUser(); // Xóa User
        navigation.replace('SignIn'); // Đẩy ra màn hình đăng nhập
      }}>
        <Text style={styles.buttonTextWhite}>Log Out</Text>
      </TouchableOpacity>
    </View>
    <BottomTabBar navigation={navigation} active="Account" />
  </SafeAreaView>
);
// ==========================================
// MAIN APP COMPONENT (CHỨA NAVIGATION)
// ==========================================
export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        {/* Chú ý: screenOptions nằm NGAY TRONG thẻ mở của Stack.Navigator */}
        <Stack.Navigator 
          initialRouteName="Splash"
          screenOptions={{
            headerLeft: () => null,
            headerBackVisible: false,
            headerTitleAlign: 'center'
          }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Number" component={NumberScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Verification" component={VerificationScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Location" component={LocationScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Explore" component={ExploreScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Beverages" component={BeveragesScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Filters" component={FiltersScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Favourite" component={FavouriteScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Account" component={AccountScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
          <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Lại Ngọc Anh - 23810310430' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
// ==========================================
// STYLES TỔNG HỢP (CŨ + MỚI)
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  bgImage: { width: '100%', height: '100%', position: 'absolute', resizeMode: 'cover' },
  overlay: { flex: 1, padding: 30, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 50 },
  titleWhite: { fontSize: 40, color: 'white', fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  subtitleWhite: { fontSize: 16, color: '#FCFCFC', textAlign: 'center', marginBottom: 30 },
  buttonMain: { backgroundColor: '#53B175', width: '100%', paddingVertical: 18, borderRadius: 15, alignItems: 'center' },
  buttonTextWhite: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  titleBlack: { fontSize: 26, fontWeight: 'bold', marginBottom: 10, color: '#181725' },
  subtitleGray: { fontSize: 16, color: '#7C7C7C', marginBottom: 30 },
  label: { fontSize: 16, color: '#7C7C7C', marginBottom: 10, fontWeight: '600' },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E2E2E2', paddingBottom: 10, marginBottom: 20 },
  inputFlex: { fontSize: 18, flex: 1 },
  socialBtn: { paddingVertical: 15, borderRadius: 15, alignItems: 'center' },
  socialBtnText: { color: 'white', fontSize: 16, fontWeight: '600' },
  backBtn: { fontSize: 24, fontWeight: 'bold', color: '#181725' },
  fabBtn: { position: 'absolute', bottom: 50, right: 20 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, marginBottom: 40 },
  
  // Styles mới cho Home, Explore, Product
  searchBox: { flexDirection: 'row', backgroundColor: '#F2F3F2', padding: 15, borderRadius: 15, alignItems: 'center', marginBottom: 20 },
  bannerImg: { width: '100%', height: 115, resizeMode: 'contain', marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 24, fontWeight: 'bold', color: '#181725' },
  seeAll: { fontSize: 16, color: '#53B175', fontWeight: 'bold' },
  
  productCard: { width: 170, padding: 15, borderWidth: 1, borderColor: '#E2E2E2', borderRadius: 18, marginRight: 15, marginBottom: 15 },
  productImg: { width: 100, height: 80, resizeMode: 'contain', alignSelf: 'center', marginBottom: 15 },
  productTitle: { fontSize: 16, fontWeight: 'bold', color: '#181725', marginBottom: 5 },
  productSub: { fontSize: 14, color: '#7C7C7C', marginBottom: 20 },
  productBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
  productPrice: { fontSize: 18, fontWeight: 'bold', color: '#181725' },
  addBtn: { backgroundColor: '#53B175', width: 45, height: 45, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  addBtnText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  
  categoryCard: { width: '47%', padding: 15, borderWidth: 1, borderRadius: 18, alignItems: 'center', marginBottom: 15 },
  categoryImg: { width: 90, height: 70, resizeMode: 'contain', marginBottom: 15 },
  categoryTitle: { fontSize: 16, fontWeight: 'bold', color: '#181725', textAlign: 'center' },
  
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 15, borderTopWidth: 1, borderTopColor: '#E2E2E2', backgroundColor: '#fff' },
  tabItem: { alignItems: 'center' },
  tabIcon: { width: 24, height: 24, marginBottom: 5, resizeMode: 'contain' },
  tabText: { fontSize: 12, fontWeight: '600' },

  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#F2F3F2' },
  detailImgContainer: { backgroundColor: '#F2F3F2', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingBottom: 40, alignItems: 'center' },
  detailImg: { width: 250, height: 200, resizeMode: 'contain' },
  qtyBtn: { fontSize: 24, color: '#B3B3B3', fontWeight: 'bold', width: 40, textAlign: 'center' },
  qtyBox: { borderWidth: 1, borderColor: '#E2E2E2', borderRadius: 15, width: 45, height: 45, justifyContent: 'center', alignItems: 'center' },
  accordion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E2E2E2', paddingTop: 15, paddingBottom: 15 },
  accordionTitle: { fontSize: 16, fontWeight: 'bold', color: '#181725' },
  detailText: { fontSize: 13, color: '#7C7C7C', lineHeight: 21, marginBottom: 20 },
  locationIcon: { width: 18, height: 22, resizeMode: 'contain' },
  groceryCard: { width: 250, height: 105, paddingHorizontal: 15, borderRadius: 18, marginRight: 15, flexDirection: 'row', alignItems: 'center' },
  groceryImg: { width: 70, height: 70, resizeMode: 'contain', marginRight: 15 },
  groceryTitle: { fontSize: 20, fontWeight: 'bold', color: '#3E423F' },
  // --- STYLES MỚI CHO CART, FAVOURITE, FILTERS ---
  cartItem: { flexDirection: 'row', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#E2E2E2', alignItems: 'center' },
  cartImg: { width: 70, height: 70, resizeMode: 'contain' },
  qtyBoxSmall: { width: 40, height: 40, borderRadius: 15, borderWidth: 1, borderColor: '#E2E2E2', justifyContent: 'center', alignItems: 'center' },
  qtyBtnSmall: { fontSize: 20, color: '#B3B3B3', fontWeight: 'bold' },
  checkoutBadge: { position: 'absolute', right: 20, backgroundColor: '#489E67', paddingVertical: 5, paddingHorizontal: 8, borderRadius: 4 },

  favItem: { flexDirection: 'row', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#E2E2E2', alignItems: 'center' },
  favImg: { width: 50, height: 50, resizeMode: 'contain' },

  filterContainer: { flex: 1, backgroundColor: '#F2F3F2', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20 },
  filterTitle: { fontSize: 24, fontWeight: 'bold', color: '#181725', marginBottom: 20 },
  checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 1, borderColor: '#B1B1B1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  checkboxActive: { backgroundColor: '#53B175', borderWidth: 0 }
});