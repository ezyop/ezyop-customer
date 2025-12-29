import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, Image, TextInput, FlatList, Pressable, ActivityIndicator, } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, background_img, bold, clock, img_url, month_name, create_booking, time_slots, api_url, Medium, semibold, customer_free_follow_up } from '../config/Constants';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import { Modal } from 'react-native';
import Loader from '../components/Loader';



const CreateAppointment = () => {

  const navigation = useNavigation();
  const route = useRoute();
  const [doctor, setDoctor] = useState(route.params.doctor_details);
  const [appointment_fee, setAppointmentFee] = useState(route.params.appointment_fee);
  const [date, setDate] = useState(undefined);
  const [time, setTime] = useState(undefined);
  const [defaultDate, setDefaultDate] = useState(new Date(1598051730000));
  const [mode, setMode] = useState('time');
  const [show, setShow] = useState(false);
  const [dates, setDateList] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [slots, setSlots] = useState([]);
  const [key_value, setKeyValue] = useState(undefined);
  const [data, setData] = useState(route.params.data)
  const [selectedTime, setSelectedTime] = useState(null);
  const formattedData = [];
  const groups = ['Morning', 'Afternoon', 'Evening'];
  const [loading, setLoading] = useState(false);
  const [freeFollowUp, setFreeFollowUp] = useState(0);


  groups.forEach(group => {
    const groupItems = slots.filter(item => item.group === group);
    if (groupItems.length > 0) {
      formattedData.push({ type: 'header', title: group });
      groupItems.forEach(item => {
        formattedData.push({ type: 'item', ...item });
      });
    }
  });


  
  useEffect(() => {
    console.log("doctordoctordoctordoctor", doctor)
    get_dates();
  }, []);



  useEffect(() => {
    customer_follow_up();
  }, []);

  useEffect(() => {
    //  alert(freeFollowUp)
  }, [freeFollowUp]);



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


  const customer_follow_up = async () => {
    console.log("customer_follow_upcustomer_follow_upcustomer_follow_up",api_url + customer_free_follow_up, {
      patient_id: global.id,
      doctor_id: doctor.id,
      hospital_id: doctor.hospital_id,
    })
    setLoading(true);

    try {
      const response = await axios.post(api_url + customer_free_follow_up, {
        patient_id: global.id,
        doctor_id: doctor.id,
        hospital_id: doctor.hospital_id,
      });

      if (response.data.status === 1) {
        console.log("API Response:", response.data);
        setFreeFollowUp(response.data.is_free_follow);
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      console.log("API Error:", error);
      alert("Sorry something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const get_time = async (date) => {
    setLoading(true);
    console.log(api_url + time_slots)
    console.log({ date: date, doctor_id: doctor.id, hospital_id: doctor.hospital_id })
    await axios({
      method: 'post',
      url: api_url + time_slots,
      data: { date: date, doctor_id: doctor.id, hospital_id: doctor.hospital_id }
    })
      .then(async response => {
        let time_slots = response.data.result
        if (response.data.status == 1) {

          setSlots(response.data.result);
          console.log("result")
          // console.log(response.data.result)
          if (time_slots.length > 0) {
            setTime(response.data.result[0].value)
            change_time(response.data.result[0].value, response.data.result[0].key)
          }
        } else {
          alert(response.data.message)
        }
        setLoading(false);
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


  const submit_data = () => {
    if (global.id == 0) {
      navigation.navigate("CheckPhone")
    } else if (selectedTime == undefined) {
      console.log(selectedTime)
      alert('Please select appointment time')
    } else if (title == "") {
      alert('Please enter the reason for appointment')
    } else if (description == "") {
      alert('Please enter the short description')
    } else if (date == undefined) {
      alert('Please select appointment date')
    } else if (appointment_fee == 0) {
      alert('Please wait admin will update fare details')
    } else {
      console.log({
        patient_id: global.id,
        doctor_id: doctor.id,
        start_time: date + ' ' + selectedTime,
        date: date,
        time: selectedTime,
        title: title,
        description: description,
        total_amount: appointment_fee,
        is_free_follow: freeFollowUp
      }

      )
      let data = {
        patient_id: global.id,
        doctor_id: doctor.id,
        start_time: date + ' ' + selectedTime,
        date: date,
        time: selectedTime,
        title: title,
        description: description,
        total_amount: freeFollowUp === 1 ? 0 : appointment_fee,
        is_free_follow: freeFollowUp

      }
      if (freeFollowUp === 1) {
        confirm_consultation(data);
      } else {
        payment_methods(data);
      }

    }
  }



  const confirm_consultation = async (data) => {
    console.log(data)
    const form_data = data;
    form_data.payment_mode = 1;
    console.log(form_data)
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + create_booking,
      data: form_data
    })
      .then(async response => {
        setLoading(false);
        console.log(response.data);
        if (response.data.status == 1) {
          alert('Your appointment created successfully');
          await navigate();
        } else {
          console.log(response.data.message)
          alert(response.data.message)
        }
      })
      .catch(error => {
        setLoading(false);
        alert(t('sorry_something_went_wrong3'));
      });
  }


    const navigate = async () => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Home" }],
        })
      );
    }


  const payment_methods = (data) => {
    console.log(data)
    //return;
    navigation.navigate("PaymentMethods", { type: 2, amount: appointment_fee, data: data, route: create_booking, from: 'appointment' });
  }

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

  /*   const show_slots = () => { 
      return slots.map((data) => {
        return (
          <TouchableOpacity onPress={change_time.bind(this,data['value'],data['key'])} style={ (data['key'] == key_value) ? styles.active_time_badge : styles.in_active_time_badge}>
            <Text style={ (data['key'] == key_value) ? styles.active_time_text : styles.in_active_time_text}>{data['key']}</Text>
          </TouchableOpacity>
        )
      });
    } */


  const renderGroup = (groupName) => {
    const groupSlots = slots.filter(item => item.group === groupName);

    if (groupSlots.length === 0) {
      return (
        <View key={groupName} style={{ marginBottom: 25 }}>
          <Text style={{
            fontSize: 14,
            fontFamily: bold,
            marginBottom: 12,
            color: colors.grey
          }}>
            {groupName}
          </Text>

          <Text style={{
            fontSize: 14,
            fontFamily: regular,
            color: '#A1A1A1',
            textAlign: 'center',
            marginTop: 10
          }}>
            No slots available
          </Text>
        </View>
      );
    }

    return (
      <View key={groupName} style={{ marginBottom: 25 }}>
        {/* Group Header */}
        <Text style={{
          fontSize: 18,
          fontFamily: bold,
          marginBottom: 12,
          color: colors.theme_fg
        }}>
          {groupName}
        </Text>

        {/* Time Slots */}
        <FlatList
          data={groupSlots}
          keyExtractor={(item, index) => item.value + index}
          numColumns={4}
          scrollEnabled={false}
          columnWrapperStyle={{ justifyContent: 'flex-start' }}
          renderItem={({ item }) => {
            const isSelected = selectedTime === item.value;
            const isDisabled = item.status !== 0;

            return (
              <TouchableOpacity
                disabled={isDisabled}
                onPress={() => setSelectedTime(item.value)}
                style={{
                  flex: 1,
                  margin: 5,
                  paddingVertical: 12,
                  backgroundColor: isDisabled
                    ? '#f3f4f6'
                    : isSelected
                      ? colors.theme_bg
                      : '#FFFFFF',
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: isSelected ? 0 : 1,
                  borderColor: isDisabled ? '#D1D1D1' : '#E0E0E0',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                  elevation: 2
                }}>
                <Text style={{
                  fontSize: 14,
                  fontFamily: regular,
                  color: isDisabled
                    ? '#A1A1A1'
                    : isSelected
                      ? '#FFFFFF'
                      : '#333333'
                }}>
                  {item.key}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Loader visible={loading} />

      <ScrollView style={{ padding: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 170, width: '100%', borderRadius: 20 }}>
          <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={background_img} />
          <View style={{ position: 'absolute', top: 0, width: '100%', flexDirection: 'row' }}>
            <View style={{ width: '60%', padding: 20 }}>
              <Text style={{ fontSize: 20, color: colors.theme_fg_three, fontFamily: bold, marginTop: 5 }}>Dr.{doctor.doctor_name}</Text>
              <Text style={{ fontSize: 12, color: colors.theme_fg_three, fontFamily: regular, marginTop: 10, letterSpacing: 1 }}>{doctor.specialist} - {doctor.sub_specialist}</Text>
              <View style={{ margin: 15 }} />
              <View style={{ borderWidth: 1, borderColor: colors.theme_fg_three, backgroundColor: colors.theme_fg_three, padding: 5, alignItems: 'center', justifyContent: 'center', borderRadius: 10, width: '70%' }}>
                <Text style={{ fontSize: 16, color: colors.theme_fg, fontFamily: bold }}>Book Now</Text>
              </View>
            </View>
            <View style={{ width: '40%', padding: 10, alignItems: 'flex-end', justifyContent: 'center' }}>
              <View style={{ height: 100, width: 100 }}>
                <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + doctor.profile_image }} />
              </View>
            </View>
          </View>
        </View>
        <View style={{ margin: 10 }} />
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
            {show_dates()}


          </ScrollView>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          {/* {
            slots.length > 0? 
              <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
             {show_slots()} 
          </ScrollView>:<View style={{padding:10,borderColor:colors.error,borderWidth:.4,borderRadius:10}}>
            <Text>Sorry No slots Available,Choose Another Date</Text>
          </View>
          } */}

        </View>
        <View style={{ backgroundColor: '#f8f9fa', marginTop: 20 }}>
          <Text style={{ fontSize: 17, color: '#2c3e50', marginBottom: 20, fontFamily: regular }}>Select a Time Slot</Text>
          <View style={{ padding: 10 }}>
            {groups.map(group => renderGroup(group))}
          </View>
        </View>
        {/*<View style={{ alignItems:'center', justifyContent:'center',}}> 
          <TouchableOpacity onPress={showTimepicker} style={styles.button1}>
            <View style={{ width:'70%', alignItems:'flex-start', justifyContent:'center', }} >
              {time == undefined ? 
              <Text style={{ color:colors.light_grey, fontFamily:regular, fontSize:13 }}>Select time</Text>
              :
              <Text style={{ color:colors.light_grey, fontFamily:regular, fontSize:13 }}>{time}</Text>
              }
            </View> 
            <View style={{ width:'30%', alignItems:'flex-end', justifyContent:'center', }} > 
              <View style={{ height: 30, width: 30 }}>
                <Image style={{ height: undefined, width: undefined, flex:1  }} source={ clock }/>
              </View> 
            </View> 
            </TouchableOpacity>
        </View> */}
        <View style={{ margin: 10 }} />
        <Text style={{ fontSize: 16, color: colors.theme_fg_two, fontFamily: bold }}>Booking For?</Text>
        <View style={{ margin: 5 }} />
        <View style={styles.textFieldcontainer}>
          <TextInput
            style={styles.textField}
            onChangeText={text => setTitle(text)}
            placeholder="May i know your health queries."
            placeholderTextColor={colors.light_grey}
            underlineColorAndroid="transparent"
          />
        </View>
        <View style={{ margin: 5 }} />
        <Text style={{ fontSize: 16, color: colors.theme_fg_two, fontFamily: bold }}>Short Description</Text>
        <View style={{ margin: 10 }} />
        <View style={{ alignItems: 'flex-start', justifyContent: 'center' }}>
          <TextInput
            style={styles.input}
            onChangeText={text => setDescription(text)}
            multiline={true}
            placeholder="Could you elaborate further."
            placeholderTextColor={colors.light_grey}
            underlineColorAndroid='transparent'
            textAlignVertical="top"
          />
        </View>
        <View style={{ margin: 5 }} />
        <View>
          {show && (
            <DateTimePicker
              testID="dateTimePicker"
              mode="time"
              value={defaultDate}
              mode={mode}
              is24Hour={true}
              display="default"
              onChange={onChange}
            />
          )}
        </View>
        <View style={{ margin: 10 }} />
        <View style={{ alignItems: 'center', height: 50, justifyContent: 'center' }}>
          {
            time && date &&
            <TouchableOpacity activeOpacity={1} onPress={submit_data} style={styles.button}>
              <Text style={{ color: colors.theme_fg_three, fontFamily: bold, fontSize: 14 }}>Make Payment</Text>
            </TouchableOpacity>
          }
        </View>
        <View style={{ margin: 20 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three
  },
  textFieldcontainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 5,
    marginBottom: 5,
    height: 45,
  },
  textFieldIcon: {
    padding: 5
  },
  textField: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    height: 45,
    backgroundColor: colors.theme_bg_three,
    fontSize: 14,
    color: colors.theme_fg_two,
    fontFamily: regular,
    borderWidth: 1,
    borderColor: colors.light_grey
  },
  input: {
    width: '100%',
    height: 100,
    borderColor: colors.light_grey,
    borderWidth: 1,
    backgroundColor: colors.theme_bg_three,
    padding: 10,
    borderRadius: 10,
    fontSize: 14,
    color: colors.grey,
    fontFamily: regular
  },
  button: {
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.theme_bg,
    width: '100%',
    height: 45,
  },
  button1: {
    padding: 10,
    borderRadius: 10,
    flexDirection: 'row',
    backgroundColor: colors.theme_fg_three,
    width: '100%',
    height: 45,
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.light_grey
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

export default CreateAppointment;
