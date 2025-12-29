import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Image,
  Text,
  Platform,
  PermissionsAndroid,
  Alert,
  Linking,
} from "react-native";
import {
  bold,
  api_url,
  customer_app_settings,
  GOOGLE_KEY,
  logo_with_name, app_name
} from "../config/Constants";
import { useNavigation, CommonActions } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";


import * as colors from "../assets/css/Colors";
import Geolocation from "@react-native-community/geolocation";
import { connect } from "react-redux";
import { updatePharmId, addToCart, updateSubtotal, updateDeliveryCharge } from '../actions/PharmOrderActions';
import {
  updateCurrentAddress,
  updateCurrentLat,
  updateCurrentLng,
  currentTag,
  updateProfilePicture,
  updateAddress,
} from "../actions/CurrentAddressActions";
import { Animated } from "react-native";
import messaging from '@react-native-firebase/messaging';
import NetInfo from "@react-native-community/netinfo";


import { StatusBar } from "react-native";



const Splash = (props) => {
  const navigation = useNavigation();
  const [poweredByText, setPoweredByText] = useState('');
  const [companyText, setCompanyText] = useState('');
  const [hasTyped, setHasTyped] = useState(false); // Track if typing has already completed
  const scaleAnim = useRef(new Animated.Value(0)).current;






  useEffect(() => {

    const unsubscribe = navigation.addListener('focus', async () => {
      checkToken();
      animateLogo();

    });
    return unsubscribe;
  }, []);



  const animateLogo = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    const checkConnection = () => {
      NetInfo.fetch().then((state) => {
        if (!state.isConnected) {
          navigation.navigate("NoInternet");
        }
      });
    };

    // Call the function immediately
    checkConnection();

    // Set up interval to call it every 10 seconds
    const interval = setInterval(checkConnection, 10000); // 10 seconds

    // Cleanup on unmount
    return () => clearInterval(interval);
  }, []);







  const checkToken = async () => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Received foreground notification:', remoteMessage);
      // Handle the notification, show an alert or local notification if needed
    });
    if (Platform.OS == 'android') {
      try {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          const fcmToken = await messaging().getToken();
          if (fcmToken) {
            console.log('fcm_token:' + fcmToken);
            global.fcm_token = fcmToken;
            app_settings();
          } else {
            Alert.alert("Sorry Unable to get your token");
          }
        } else {
          Alert.alert("Sorry Unable to get your permission");
        }
      } catch (error) {
        console.error('FCM token retrieval error:', error);
        Alert.alert("Sorry Unable to get your token");
      }
    }
    else {
      messaging()
        .requestPermission()
        .then(authStatus => {
          messaging()
            .getToken()
            .then(token => {
              global.fcm_token = token;
              console.log('fcm_token:' + token);
              app_settings();
            });

        })
        .catch(error => {
          console.log('Error requesting permission:', error);
          global.fcm_token = '123456';
          app_settings()

        });

    }
    unsubscribe()
  }






  const app_settings = async () => {
    console.log(api_url + customer_app_settings)
    axios({
      method: "get",
      url: api_url + customer_app_settings,
    })
      .then(async (response) => {


        await props.updateDeliveryCharge(response.data.result.pharm_delivery_charge);
        await saveData(response.data.result);
      })
      .catch((error) => {

        alert(t('sorry_something_went_wrong'))
      });
  };


  const saveData = async (data) => {
    const id = await AsyncStorage.getItem("id");
    const customer_name = await AsyncStorage.getItem("customer_name");
    const phone_number = await AsyncStorage.getItem("phone_number");
    const phone_with_code = await AsyncStorage.getItem("phone_with_code");
    const email = await AsyncStorage.getItem("email");
    const profile_picture = await AsyncStorage.getItem("profile_picture");
    const cart_items = await AsyncStorage.getItem("cart_items");
    const sub_total = await AsyncStorage.getItem("sub_total");
    const pharm_id = await AsyncStorage.getItem("pharm_id");
    global.app_name = data.app_name;
    global.currency = data.default_currency;
    global.currency_short_code = data.currency_short_code;
    global.user_type = data.user_type;
    global.admin_contact_number = data.contact_number;
    global.razorpay_key = data.razorpay_key;
    global.mode = data.mode;
    global.admin_phone_number = data.admin_phone_number;
    global.paystack_key = data.paystack_key;
    global.paystack_live_key = data.paystack_live_key;
    global.flutterwave_public_key = data.flutterwave_public_key;
    await props.updateProfilePicture(profile_picture);
    if (sub_total) {
      await props.addToCart(JSON.parse(cart_items));
      await props.updateSubtotal(parseFloat(sub_total).toFixed(2));
      await props.updatePharmId(parseInt(pharm_id));
    }
    if (id !== null) {
      global.id = await id;
      global.customer_name = await customer_name;
      global.phone_number = await phone_number;
      global.phone_with_code = await phone_with_code;
      global.email = await email;

      check_location();
    } else {
      global.id = 0;
      check_location();
    }
  };

  const check_location = async () => {
    if (Platform.OS === "android") {
      try {
        await promptForEnableLocationIfNeeded({
          interval: 10000,
          fastInterval: 5000,
        });

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: t("location_access_required"),
            message: app_name + " needs to access your location for show nearest labs",
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          await getInitialLocation();
        } else {
          alert("Sorry unable to fetch your location");
          await getInitialLocation();
        }
      } catch (err) {
        await getInitialLocation();
      }
    } else {
      await getInitialLocation();
    }
  };


  const getInitialLocation = async () => {
    Geolocation.getCurrentPosition(
      (position) => {
        onRegionChange(position.coords);
      },
      (error) => {
        navigate_app();
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const onRegionChange = async (value) => {
    //props.addCurrentAddress('Please wait...')
    fetch(
      "https://maps.googleapis.com/maps/api/geocode/json?address=" +
      value.latitude +
      "," +
      value.longitude +
      "&key=" +
      GOOGLE_KEY
    )
      .then((response) => response.json())
      .then(async (responseJson) => {
        if (responseJson.results[0].formatted_address != undefined) {
          let address = await responseJson.results[0].formatted_address;
          await props.updateCurrentAddress(address);
          await props.updateCurrentLat(value.latitude);
          await props.updateCurrentLng(value.longitude);
          await props.currentTag("Current Address");

          navigate_app();
        } else {
          alert(t('sorry_something_went_wrong'))
        }
      });
  };

  const navigate_app = async () => {

    if (global.id !== 0) {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Home" }],
        })
      );
    } else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Home" }],
        })
      );
    }
  }

  return (
    <View style={styles.background}>
      <StatusBar backgroundColor="transparent" barStyle={'dark-content'} translucent />
      <View style={styles.logo_container}>
        <Image
          source={logo_with_name}
          style={[
            styles.logo,
          ]}
        />
      </View>
      <View style={{ margin: 5 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    height: "100%",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  logo_container: {
    height: 300,
    width: 300,
  },
  logo: {
    height: undefined,
    width: undefined,
    flex: 1,
  },

  typingText: {
    fontSize: 14,
    fontFamily: 'regular',
    color: '#000', // Replace with colors.theme_fg_two
    letterSpacing: 1,
  },
  boldText: {
    fontSize: 16,
    fontFamily: bold,
    color: '#000', // Replace with colors.theme_fg_two
    letterSpacing: 1,
  },

  spl_text: {
    fontFamily: bold,
    fontSize: 22,
    color: colors.theme_fg,
    letterSpacing: 2,
  },
  des_text: {
    fontFamily: bold,
    fontSize: 18,
    color: colors.theme_fg_two,
    letterSpacing: 2,
  }
});

function mapStateToProps(state) {
  return {
    current_address: state.current_location.current_address,
    current_lat: state.current_location.current_lat,
    current_lng: state.current_location.current_lng,
    current_tag: state.current_location.current_tag,
    profile_picture: state.current_location.profile_picture,
    address: state.current_location.address,
    delivery_charge: state.order.delivery_charge,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateCurrentAddress: (data) => dispatch(updateCurrentAddress(data)),
  updateCurrentLat: (data) => dispatch(updateCurrentLat(data)),
  updateCurrentLng: (data) => dispatch(updateCurrentLng(data)),
  currentTag: (data) => dispatch(currentTag(data)),
  updateTaxList: (data) => dispatch(updateTaxList(data)),
  updateProfilePicture: (data) => dispatch(updateProfilePicture(data)),
  updateAddress: (data) => dispatch(updateAddress(data)),
  updateDeliveryCharge: (data) => dispatch(updateDeliveryCharge(data)),
  addToCart: (data) => dispatch(addToCart(data)),
  updateSubtotal: (data) => dispatch(updateSubtotal(data)),
  updatePharmId: (data) => dispatch(updatePharmId(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Splash);