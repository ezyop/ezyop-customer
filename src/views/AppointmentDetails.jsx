import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Image, View, SafeAreaView, Text, ImageBackground, TouchableOpacity, Linking } from 'react-native';
import * as colors from '../assets/css/Colors';
import Icon, { Icons } from '../components/Icons'
import { confirmed_icon, rejected_icon, waiting_icon, theme_gradient, regular, bold, img_url, time_slots, api_url, month_name, appointment_resheduling, Medium } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import Moment from 'moment';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import RBSheet from 'react-native-raw-bottom-sheet';
import { ScrollView } from 'react-native';
import axios from 'axios';

const AppointmentDetails = () => {

  const navigation = useNavigation();
  const route = useRoute();
  const [data, setData] = useState(route.params.data);
  const [is_error, setError] = useState(0);
  const [show, setShow] = useState(false);
  const [dates, setDateList] = useState([]);
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState(undefined);
  const [time, setTime] = useState(undefined);
  const refRBSheet = useRef(null);
  const [key_value, setKeyValue] = useState(undefined);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    console.log("slotsslots", slots)
    get_dates();
  }, []);

  const get_dates = async () => {
    let dates = [];
    for (let i = 0; i < 7; i++) {
      if (i == 0) {
        let today = new Date();
        dates[i] = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
      } else {
        let today = new Date();
        let new_date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        dates[i] = new_date.getFullYear() + '-' + (new_date.getMonth() + 1) + '-' + new_date.getDate();
      }
    }
    setDateList(dates);
    setDate(dates[0]);
    get_time(dates[0]);
  }

  const get_time = async (date) => {

    console.log(api_url + time_slots)
    console.log({ date: date, doctor_id: data.doctor_id, hospital_id: data.hospital_id })
    await axios({
      method: 'post',
      url: api_url + time_slots,
      data: { date: date, doctor_id: data.doctor_id, hospital_id: data.hospital_id }
    })
      .then(async response => {
        let time_slots = response.data.result
        if (response.data.status == 1) {

          setSlots(response.data.result);
          console.log("result")
          console.log("", response.data.result)
          if (time_slots.length > 0) {
            setTime(response.data.result[0].value)
            change_time(response.data.result[0].value, response.data.result[0].key)
          }
        } else {
          alert(response.data.message)
        }
      })
      .catch(error => {
      });
  }

  const onChange = async (event, selectedTime) => {
    setShow(false);
    let hours = await selectedTime.getHours(),
      minutes = await selectedTime.getMinutes(),
      seconds = await selectedTime.getSeconds();
    let time = await hours + ":" + minutes + ":" + seconds;
    setDefaultDate(selectedTime);
    setTime(time);
  };

  const change_date = (date) => {
    setDate(date);
    get_time(date);
  };

  const change_time = (time, key) => {
    console.log("time", time, key)
    setTime(time);
    setKeyValue(key);
  };

  const handleBackButtonClick = () => {
    navigation.goBack()
  }

  const call_redirection = (latitude, longitude) => {
    var lat = latitude;
    var lng = longitude;
    if (lat != 0 && lng != 0) {
      var scheme = Platform.OS === 'ios' ? 'maps:' : 'geo:';
      var url = scheme + `${lat},${lng}`;
      if (Platform.OS === 'android') {
        Linking.openURL("google.navigation:q=" + lat + " , " + lng + "&mode=d");
      } else {
        Linking.openURL('https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng + '&travelmode=driving');
      }
    }
  }



  const doctor_resheduling = async (date, time) => {
    const datetime = `${date} ${time}`;
    console.log("Request:", api_url + appointment_resheduling, {
      id: data.id,
      start_time: datetime,
      date: date,
      time: time,
    });

    try {
      setLoading(true);

      const response = await axios.post(api_url + appointment_resheduling, {
        id: data.id,
        date: date,
        start_time: datetime,
        time: time,
      });

      setLoading(false);

      if (response.data.status === 1) {
        refRBSheet.current.open()
        alert("Your Booking is Rescheduled Successfully");
        navigation.goBack();
      } else {
        alert(response.data.message || "Failed to reschedule");
      }

    } catch (error) {
      console.log("Rescheduling Error:", error);
      setLoading(false);
      alert("Sorry, something went wrong.");
    }
  };




  const show_dates = () => {
    return dates.map((data) => {
      let temp = data.split('-');
      let cur_date = temp[2];
      let month = month_name[temp[1] - 1];
      return (
        <TouchableOpacity onPress={change_date.bind(this, data)} style={(data == date) ? styles.active_badge : styles.in_active_badge}>
          <Text style={(data == date) ? styles.active_text : styles.in_active_text}>{cur_date}</Text>
          <View style={{ margin: 1 }} />
          <Text style={(data == date) ? styles.active_text : styles.in_active_text}>{month}</Text>
        </TouchableOpacity>
      )
    });
  }

  const show_slots = () => {
    return slots.map((data) => {
      return (
        <TouchableOpacity onPress={change_time.bind(this, data['value'], data['key'])} style={(data['key'] == key_value) ? styles.active_time_badge : styles.in_active_time_badge}>
          <Text style={(data['key'] == key_value) ? styles.active_time_text : styles.in_active_time_text}>{data['key']}</Text>
        </TouchableOpacity>
      )
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
        <ImageBackground source={theme_gradient} resizeMode="cover" style={styles.image}>
          {data.slug == "waiting_for_confirmation" &&
            <Image source={waiting_icon} style={{ height: 100, width: 100 }} />
          }
          {data.slug == "booking_confirmed" &&
            <Image source={confirmed_icon} style={{ height: 100, width: 100 }} />
          }
          {data.slug == "booking_rejected" &&
            <Image source={rejected_icon} style={{ height: 100, width: 100 }} />
          }
          {data.slug == "booking_completed" &&
            <Image source={confirmed_icon} style={{ height: 100, width: 100 }} />
          }
          <View style={{ margin: 10 }} />
          <Text style={{ fontFamily: bold, color: colors.theme_fg_three, fontSize: 18 }}>{data.status_name}</Text>
        </ImageBackground>
        <DropShadow
          style={{
            margin: 10,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 0,
            },
            shadowOpacity: 0.1,
            shadowRadius: 5,
          }}
        >

          <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
            <View style={{ padding: 20, justifyContent: 'center', width: '90%', marginLeft: '5%', marginRight: '5%', position: 'absolute' }}>

              <Text style={{ fontFamily: bold, color: colors.theme_fg, fontSize: 15 }}>Booking ID : #{data.id}</Text>
              <View style={{ margin: 5 }} />
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: '30%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Image source={{ uri: img_url + data.profile_image }} style={{ height: 70, width: 70, borderRadius: 5 }} />
                </View>
                <View style={{ width: '70%', alignItems: 'flex-start', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 16 }}>{data.hospital_name}</Text>
                  <View style={{ margin: 1 }} />
                  <Text style={{ fontFamily: bold, color: colors.grey, fontSize: 14 }}>Dr.{data.doctor_name}</Text>
                  <View style={{ margin: 2 }} />
                  <View style={{ flexDirection: 'row' }}>
                    <View style={{ width: '80%' }}>
                      <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontFamily: regular, color: colors.grey, fontSize: 13 }}>{data.address}</Text>
                    </View>
                    <TouchableOpacity activeOpacity={1} onPress={call_redirection.bind(this, data.latitude, data.longitude)} style={{ width: '20%', alignItems: 'flex-end' }}>
                      <Icon type={Icons.Feather} name="navigation" color={colors.theme_fg} style={{ fontSize: 25 }} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              <View style={{ margin: 10 }} />
              <Text style={{ fontFamily: regular, color: colors.grey, fontSize: 13 }}>{data.title}</Text>
              <View style={{ margin: 10 }} />
              <View style={{ flexDirection: 'row', width: '100%' }}>
                <View style={{ flexDirection: 'row', width: '60%', alignItems: 'center', justifyContent: 'flex-start' }}>
                  <Icon type={Icons.AntDesign} name="calendar" style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg }} />
                  <View style={{ margin: 5 }} />
                  <Text style={{ fontFamily: regular, color: colors.grey, fontSize: 13, alignSelf: 'center', justifyContent: 'flex-end' }}>Appointment Date</Text>
                </View>
                <View style={{ width: '40%', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 13, alignSelf: 'flex-start' }}>{Moment(data.start_time).format('DD MMMM-YYYY')}</Text>
                </View>
              </View>
              <View style={{ margin: 5 }} />
              <View style={{ flexDirection: 'row', width: '100%' }}>
                <View style={{ flexDirection: 'row', width: '60%', alignItems: 'center', justifyContent: 'flex-start' }}>
                  <Icon type={Icons.AntDesign} name="clockcircleo" style={{ fontSize: 20, fontFamily: bold, color: colors.theme_fg }} />
                  <View style={{ margin: 5 }} />
                  <Text style={{ fontFamily: regular, color: colors.grey, fontSize: 13, alignSelf: 'center', justifyContent: 'flex-end' }}>Appointment Time</Text>
                </View>
                <View style={{ width: '40%', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 13, alignSelf: 'flex-start' }}>{Moment(data.start_time).format('hh:mm A')}</Text>
                </View>
              </View>
              {data.slug == "waiting_for_confirmation" && (
              <TouchableOpacity style={{ marginVertical: 30, alignItems: "center" }} onPress={() => refRBSheet.current.open()}>
                <Text style={{ backgroundColor: colors.theme_bg, width: "100%", textAlign: "center", padding: 15, borderRadius: 10, color: colors.theme_bg_three, fontSize: 15, fontFamily: Medium }}>Reshedule Now </Text>

              </TouchableOpacity>
              )}
            </View>
          </View>


        </DropShadow>
        <TouchableOpacity onPress={handleBackButtonClick} style={{ padding: 10, position: 'absolute' }}>
          <Icon type={Icons.Feather} name="arrow-left" color={colors.theme_fg_three} style={{ fontSize: 30 }} />
        </TouchableOpacity>
      </Animatable.View>

      <RBSheet
        ref={refRBSheet}
        height={350}
        closeOnDragDown={true}
        closeOnPressMask={false}

        customStyles={{
          container: {
            backgroundColor: '#e9edf5',
            borderTopLeftRadius: 25,
            borderTopRightRadius: 25,
            shadowColor: '#000', // Shadow color for the border
            shadowOffset: { width: 0, height: -2 }, // Shadow offset to the top
            shadowOpacity: 0.2, // Shadow opacity
            shadowRadius: 4,
            elevation: 5, // Shadow for Android
          },
          wrapper: {
            backgroundColor: "transparent"
          },
          draggableIcon: {
            backgroundColor: "#000"
          }
        }}
      >
        <View style={{ padding: 10 }}>
          <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg_two }}>Select your date</Text>
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
              {show_dates()}
            </ScrollView>
          </View>
          <View style={{ margin: 10 }} />
          <Text style={{ fontFamily: bold, fontSize: 14, color: colors.theme_fg_two }}>Select your Time</Text>
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
              {show_slots()}
            </ScrollView>
          </View>
        </View>
        <TouchableOpacity style={{ alignItems: "center", marginTop: 20, paddingHorizontal: 10 }} onPress={() => doctor_resheduling(date, time)}>
          <Text style={{ backgroundColor: colors.theme_bg, width: "100%", textAlign: "center", padding: 15, borderRadius: 10, color: colors.theme_bg_three, fontSize: 15, }}>Done</Text>
        </TouchableOpacity>
      </RBSheet>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three
  },
  image: {
    justifyContent: "center",
    alignItems: 'center',
    height: 300,
    width: '100%'
  },
  in_active_badge: {
    borderWidth: 1,
    borderColor: colors.light_grey,
    backgroundColor: colors.theme_fg_three,
    padding: 5,
    width: 60,
    height: 60,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  in_active_time_badge: {
    borderWidth: 1,
    borderColor: colors.light_grey,
    backgroundColor: colors.theme_fg_three,
    padding: 5,
    width: 100,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  active_badge: {
    borderWidth: 1,
    borderColor: colors.theme_bg,
    backgroundColor: colors.theme_bg,
    padding: 5,
    width: 60,
    height: 60,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  active_time_badge: {
    borderWidth: 1,
    borderColor: colors.theme_bg,
    backgroundColor: colors.theme_bg,
    padding: 5,
    width: 100,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  in_active_text: {
    fontSize: 12,
    color: colors.theme_fg_two,
    fontFamily: bold
  },
  in_active_time_text: {
    fontSize: 12,
    color: colors.theme_fg_two,
    fontFamily: bold
  },
  active_text: {
    fontSize: 12,
    color: colors.theme_fg_three,
    fontFamily: bold
  },
  active_time_text: {
    fontSize: 12,
    color: colors.theme_fg_three,
    fontFamily: bold
  }
});

export default AppointmentDetails;