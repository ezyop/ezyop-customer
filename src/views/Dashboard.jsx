import React, { useState, useEffect } from 'react';
import { StyleSheet, Image, View, SafeAreaView, Dimensions, Text, ScrollView, TouchableOpacity, ImageBackground, Linking } from 'react-native';
import * as colors from '../assets/css/Colors';
import { img_url, regular, bold, home, api_url, location, semibold, Medium } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import { updateCurrentAddress, updateCurrentLat, updateCurrentLng, currentTag, updateAddress } from '../actions/CurrentAddressActions';
import axios from 'axios';
import { connect } from 'react-redux';
import DropShadow from "react-native-drop-shadow";
import Loader from '../components/Loader';
import Icon, { Icons } from '../components/Icons';
import { StatusBar } from '../components/StatusBar';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Modal from "react-native-modal";
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import NetInfo from "@react-native-community/netinfo";


const Dashboard = (props) => {

  const navigation = useNavigation();
  const route = useRoute();
  const [banners, setBanners] = useState([]);
  const [services, setServices] = useState([]);
  const [symptoms_first, setSymptomsFirst] = useState([]);
  const [symptoms_second, setSymptomsSecond] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [labs, setLabs] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [is_error, setError] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recommended_doctors, setRecomendedDoctors] = useState([]);
  const [top_rated_doctors, setTopRatedDoctors] = useState([]);
  const [notice, setNotice] = useState(false)


  const doctor_categories = () => {
    navigation.navigate("DoctorCategories")
  }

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
  useEffect(() => {
    important_notice();
    get_home_details();
  }, []);

  const get_home_details = async () => {
    console.log("", api_url + home)
    console.log({ lat: 9.9252, lng: 78.1198 })
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + home,
      data: { lat: props.current_lat, lng: props.current_lng }
    })
      .then(async response => {
        setLoading(false);
        if (response.data.status == 1) {
          console.log(response.data.result);
          setBanners(response.data.result.banners);
          const customOrder = [2, 1, 3, 4];
          const sortedServices = response.data.result.services.sort(
            (a, b) => customOrder.indexOf(a.id) - customOrder.indexOf(b.id)
          );
          setServices(sortedServices);
          setSymptomsFirst(response.data.result.symptoms_first);
          setSymptomsSecond(response.data.result.symptoms_second);
          setVendors(response.data.result.vendors);
          setLabs(response.data.result.labs);
          setHospitals(response.data.result.hospitals);
          setRecomendedDoctors(response.data.result.recommended_doctors);
          setTopRatedDoctors(response.data.result.top_rated_doctors);
          //console.log(response.data.result)
        } else {
          setError(1);
        }
      })
      .catch(error => {
        setLoading(false);
        alert(error);
      });
  }
  async function important_notice() {
    try {
      const hasSeenNotice = await AsyncStorage.getItem('hasSeenNotice');
      if (!hasSeenNotice) {
        setNotice(true);
        await AsyncStorage.setItem('hasSeenNotice', 'true');
      }
    } catch (error) {
      console.error('Failed to check AsyncStorage:', error);
    }
  }

  const navigate = (route, param) => {
    console.log(route, param)
    navigation.navigate(route, { type: param });
  }

  const navigate_symptoms = (specialist, type) => {
    navigation.navigate('DoctorList', { specialist: specialist, type: type })
  }

  const navigate_vendors = (pharm_id, vendor_name) => {
    navigation.navigate("PharmCategories", { pharm_id: pharm_id, vendor_name: vendor_name });
  }

  const banners_list = () => {
    return banners.map((data) => {
      return (
        <TouchableOpacity onPress={open_linking.bind(this, data.link)} activeOpacity={1}>
          <ImageBackground source={{ uri: img_url + data.url }} imageStyle={styles.home_style2} style={styles.home_style3} />
        </TouchableOpacity>
      )
    });
  }

  const open_linking = (url) => {
    if (url) {
      Linking.openURL(url);
    }
  }

  const stepIcons = [
    {
      iconType: Icons.FontAwesome,
      iconName: "stethoscope",
      label: "Washing",
      action: 'WashingAction',
      id: 1,
      service_image: 'service1.png',
    },
    {
      iconType: Icons.MaterialCommunityIcons,
      iconName: "calendar-clock-outline",
      label: "Machine Wash",
      action: 'MachineWashAction',
      id: 2,
      service_image: 'service2.png',
    },
    {
      iconType: Icons.Fontisto,
      iconName: "pills",
      label: "Ironing",
      action: 'IroningAction',
      id: 3,
      service_image: 'service3.png',
    },
    {
      iconType: Icons.Fontisto,
      iconName: "test-tube",
      label: "Delivery",
      action: 'DeliveryAction',
      id: 4,
      service_image: 'service4.png',
    },
  ];


  const stepTexts = [
    'Appointment',
    'Consultation',
    'Medicine',
    'Lab Test',
  ];

  /* 
    const services_list = () => {
      return stepIcons.map((data,index) => {
        return (
          <TouchableOpacity activeOpacity={1} style={{padding: 6}} onPress={navigate.bind(this, data.action, data.id)}>
             <DropShadow
                  style={{
                  width:60,
                  shadowColor: "#000",
                  shadowOffset: {
                  width: 0,
                  height: 0,
                  },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,margin:1
                  }}
              > 
              <View style={{borderRadius:40, backgroundColor:colors.theme_fg_three,alignItems:'center',justifyContent:'center',height:60,width:60,marginTop:10,marginBottom:10}}>
              <ImageBackground  source={{ uri: img_url + data.service_image }}
               style={styles.ban_style3} resizeMode='contain'/>
                <Icon type={data.iconType}  name={data.iconName} size={30}      color={colors.theme_bg}
              />
            </View>
            </DropShadow>
            <Text style={{fontFamily:regular,color:colors.theme_fg_two,fontSize:12,marginTop:10,textAlign:"center",width:80}} numberOfLines={2}>{stepTexts[index]}</Text>
          </TouchableOpacity>
        )
      });
    } */


  const services_list = () => {
    return services.map((data) => {
      return (
        <TouchableOpacity activeOpacity={1} style={{ padding: 10 }} onPress={navigate.bind(this, data.action, data.id)}>
          <View style={{ borderRadius: 10, backgroundColor: colors.theme_fg_three }}>
            <Image source={{ uri: img_url + data.service_image }} style={styles.ban_style3} resizeMode='contain' />
            <Text style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 10, marginTop: 10, textAlign: "center", }}>{data.service_name}</Text>
          </View>
        </TouchableOpacity>
      )
    });
  }



  const symptoms_first_list = () => {
    return symptoms_first.map((data) => {
      return (
        <TouchableOpacity onPress={navigate_symptoms.bind(this, data.specialist_id, 1)} style={{ alignItems: 'center', width: (Dimensions.get('window').width / 4) - 17, }}>
          <View style={{ height: 70, width: 70, borderRadius: 10 }}>
            <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + data.symptom_image }} />
          </View>
          <View style={{ margin: 5 }} />
          <Text style={{ fontSize: 10, color: colors.theme_fg_two, fontFamily: semibold, marginTop: 5 }}>{data.symptom_name}</Text>
        </TouchableOpacity>
      )
    });
  }

  const symptoms_second_list = () => {
    return symptoms_second.map((data) => {
      return (
        <TouchableOpacity onPress={navigate_symptoms.bind(this, data.specialist_id, 1)} style={{ alignItems: 'center', width: (Dimensions.get('window').width / 4) - 17, }}>
          <View style={{ height: 70, width: 70, borderRadius: 10 }}>
            <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10 }} source={{ uri: img_url + data.symptom_image }} />
          </View>
          <View style={{ margin: 5 }} />
          <Text style={{ fontSize: 10, color: colors.theme_fg_two, fontFamily: semibold, marginTop: 5 }}>{data.symptom_name}</Text>
        </TouchableOpacity>
      )
    });
  }

  const show_vendors = () => {
    return vendors.map((data) => {
      return (
        <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
          <DropShadow
            style={{
              width: 200,

              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 0,
              },
              shadowOpacity: 0.1,
              shadowRadius: 5,
            }}
          >
            <TouchableOpacity activeOpacity={1} onPress={navigate_vendors.bind(this, data.id, data.store_name)} style={{ alignItems: 'center', borderRadius: 10, backgroundColor: colors.theme_fg_three, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 200, height: 100 }}>
                <Image source={{ uri: img_url + data.store_image }} style={{ width: undefined, height: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
              </View>
              <View style={{ margin: 10 }} />
              <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>{data.store_name}</Text>
              <View style={{ margin: 5 }} />
              <View style={{ width: '90%', marginLeft: '5%', flexDirection: 'row', paddingLeft: 10, paddingRight: 10, alignItems: 'center' }}>
                <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{data.address}</Text>
              </View>
              <View style={{ margin: 5 }} />
            </TouchableOpacity>
          </DropShadow>
        </View>
      )
    });
  }

  const hospital_details = (data) => {
    navigation.navigate("HospitalDetails", { data: data });
  }

  const view_all = (title, type, data) => {
    // console.log(title,type,data)
    navigation.navigate("ViewList", { data: data, title: title, type: type });
  }

  const show_hospitals = () => {
    return hospitals.map((data) => {
      return (
        /*  <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
           <TouchableOpacity activeOpacity={1} onPress={hospital_details.bind(this, data)}>
           <DropShadow
             style={{
             shadowColor: "#000",
             shadowOffset: {
             width: 0,
             height: 0,
             },
             shadowOpacity: 0.1,
             shadowRadius: 5,
             }}
           > 
             <View style={{borderRadius:10, backgroundColor:colors.theme_fg_three}}>
               <View style={{ width: '100%', alignItems: 'center', backgroundColor: colors.theme_fg_three, borderRadius: 10 }} >
                 <View style={{ width: 200, alignItems: 'flex-start', justifyContent: 'center' }} >
                   <View style={{width: 200, height: 100}} >
                   <Image style={{ height: undefined, width: undefined, flex: 1,borderTopLeftRadius:10, borderTopRightRadius:10  }} source={{ uri: img_url + data.hospital_logo }} />
                   </View>
                 </View>
                 <View style={{ margin: 5 }} />
                 <View style={{ justifyContent: 'flex-start' }} >
                   <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>{data.hospital_name}</Text>
                  
                 </View>
               </View>
               <View style={{ margin: 5 }} />
               <View style={{ width: '90%', marginLeft: '5%', flexDirection: 'row', paddingLeft: 10, paddingRight: 10, alignItems: 'center' }}>
                 <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{data.address}</Text>
               </View>
               <View style={{ margin: 5 }} />
               </View>
             </DropShadow>
           </TouchableOpacity>
         </View> */

        <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
          <DropShadow
            style={{
              width: 200,

              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 0,
              },
              shadowOpacity: 0.1,
              shadowRadius: 5,
            }}
          >
            <TouchableOpacity activeOpacity={1} onPress={hospital_details.bind(this, data)} style={{ alignItems: 'center', borderRadius: 10, backgroundColor: colors.theme_fg_three, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 200, height: 100 }}>
                <Image source={{ uri: img_url + data.hospital_logo }} style={{ width: undefined, height: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
              </View>
              <View style={{ margin: 10 }} />
              <Text style={{ fontSize: 14, color: colors.theme_fg_two, fontFamily: bold }}>{data.hospital_name}</Text>
              <View style={{ margin: 5 }} />
              <View style={{ width: '90%', marginLeft: '5%', flexDirection: 'row', paddingLeft: 10, paddingRight: 10, alignItems: 'center' }}>
                <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{data.address}</Text>
              </View>
              <View style={{ margin: 5 }} />
            </TouchableOpacity>
          </DropShadow>
        </View>
      )
    });
  }

  const show_recommended_doctors = () => {
    return recommended_doctors.map((data) => {
      return (
        <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
          <TouchableOpacity activeOpacity={1} onPress={consult_doctors.bind(this, data.specialist_id, 1)}>
            <DropShadow
              style={{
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
                <View style={{ width: '100%', backgroundColor: colors.theme_fg_three, borderRadius: 10 }} >
                  <View style={{ width: 200 }} >
                    <View style={{ height: 200, width: '100%' }} >
                      <Image style={{ height: undefined, width: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} source={{ uri: img_url + data.profile_image }} />
                    </View>
                  </View>
                  <View style={{ margin: 5 }} />
                  <View style={{ justifyContent: 'space-between', flexDirection: 'row', paddingHorizontal: 10 }} >
                    <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>Dr.{data.doctor_name}</Text>
                    <View style={{ margin: 5 }} />
                    {data.overall_ratings ? (
                      <Text style={{ fontSize: 14, color: colors.grey, fontFamily: bold }}>
                        ⭐ {data.overall_ratings}
                      </Text>
                    ) : null}
                  </View>

                  <View style={{ justifyContent: 'space-between', flexDirection: 'row', paddingHorizontal: 10 }} >
                    <Text style={{ fontSize: 14, color: colors.grey, fontFamily: Medium, }}>{data.qualification}</Text>
                    <View style={{ margin: 5 }} />
                    {data.overall_ratings ? (

                      <Text style={{ fontSize: 14, color: colors.grey, fontFamily: Medium, }}>Exp {data.experience}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={{ margin: 5 }} />
              </View>
            </DropShadow>
          </TouchableOpacity>
        </View>
      )
    });
  }

  const create_appointment = (doctor_details) => {
    navigation.navigate("CreateAppointment", { doctor_details: doctor_details, appointment_fee: doctor_details.appointment_fee });
  }

  const consult_doctors = (specialist, type, hospital_id) => {
    navigation.navigate("DoctorList", { specialist: specialist, hospital_id: hospital_id, type: type });
  }

  const show_top_rated_doctors = () => {
    return top_rated_doctors.map((data) => {
      return (
        <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
          <TouchableOpacity activeOpacity={1} onPress={consult_doctors.bind(this, data.specialist_id, 1)}>
            <DropShadow
              style={{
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
                <View style={{ width: '100%', backgroundColor: colors.theme_fg_three, borderRadius: 10 }} >
                  <View style={{ width: 200 }} >
                    <View style={{ height: 200, width: '100%' }} >
                      <Image style={{ height: undefined, width: undefined, flex: 1, borderRadius: 10, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} source={{ uri: img_url + data.profile_image }} />
                    </View>
                  </View>
                  <View style={{ margin: 5 }} />
                  <View style={{ justifyContent: 'space-between', flexDirection: 'row', paddingHorizontal: 10 }} >
                    <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>Dr.{data.doctor_name}</Text>
                    <View style={{ margin: 5 }} />
                    {data.overall_ratings ? (
                      <Text style={{ fontSize: 14, color: colors.grey, fontFamily: bold }}>
                        ⭐ {data.overall_ratings}
                      </Text>
                    ) : null}
                  </View>

                  <View style={{ justifyContent: 'space-between', flexDirection: 'row', paddingHorizontal: 10 }} >
                    <Text style={{ fontSize: 14, color: colors.grey, fontFamily: Medium, }}>{data.qualification}</Text>

                    <View style={{ margin: 5 }} />
                    {data.overall_ratings ? (

                      <Text style={{ fontSize: 14, color: colors.grey, fontFamily: Medium, }}>Exp {data.experience}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={{ margin: 5 }} />
              </View>
            </DropShadow>
          </TouchableOpacity>
        </View>
      )
    });
  }

  const navigate_lab_details = (id, name) => {
    navigation.navigate("LabDetails", { lab_id: id, lab_name: name })
  }

  const show_labs = () => {
    return labs.map((data) => {
      return (
        <View style={{ marginBottom: 20, margin: 5, width: 200 }} >
          <TouchableOpacity activeOpacity={1} onPress={navigate_lab_details.bind(this, data.id, data.lab_name)} style={{ width: 200,
            
           }}>
            <DropShadow
              style={{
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
                <View style={{ width: '100%', alignItems: 'center', backgroundColor: colors.theme_fg_three, borderRadius: 10 }}>
                  <View style={{ width: 200 }}>
                    <View style={{ width: 200, height: 100 }} >
                      <Image
                        style={{ height: undefined, width: undefined, flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
                        source={{ uri: img_url + data.lab_image }}
                      />
                    </View>
                  </View>
                  <View style={{ margin: 5 }} />
                  <View style={{ justifyContent: 'flex-start' }}>
                    <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>{data.lab_name}</Text>
                      <View style={{ margin: 5 }} />
                      <View style={{ width: '90%', marginLeft: '5%', flexDirection: 'row', paddingLeft: 10, paddingRight: 10, alignItems: 'center' }}>
                        <Text numberOfLines={2} ellipsizeMode='tail' style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>{data.address}</Text>
                      </View>
                      <View style={{ margin: 5 }} />
                    </View>
                  </View>
                </View>
              </View>
            </DropShadow>
          </TouchableOpacity>
        </View>
      )
    });
  }

  const set_address = () => {
    navigation.navigate("SelectCurrentLocation")
  }


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      {/* <Loader visible={loading} /> */}
      <ScrollView style={{ padding: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ margin: 5 }} />
        <View style={styles.header} >
          <TouchableOpacity onPress={set_address} style={{ height: 30, width: 22 }}>
            <Image style={{ height: undefined, width: undefined, flex: 1, }} source={location} />
          </TouchableOpacity>
          <View style={{ margin: 5 }} />
          <TouchableOpacity onPress={set_address} style={{ width: '80%' }}>
            <Text style={{ color: colors.theme_fg_two, fontFamily: bold }}>{props.current_tag}</Text>
            <Text numberOfLines={1} style={{ color: colors.theme_fg_two, fontSize: 12, fontFamily: regular }}>{props.current_address}</Text>
          </TouchableOpacity>
          {/*  <TouchableOpacity onPress={navigate_pharm_cart.bind(this)} style={{ height: 30, width: 20, justifyContent: 'center', alignItems: 'center' }}>
            <Icon type={Icons.Ionicons} name="cart" style={{ fontSize: 25, color: colors.theme_fg }} />
            {props.cart_count != 0?
              <Text style={{ color: colors.theme_fg_three, fontFamily: bold, fontSize: 16 , backgroundColor: 'red', borderRadius: 10, justifyContent: 'center', textAlign: 'center', position: 'absolute', top: -10, left: 16, width: 20 }}>{props.cart_count}</Text>
              :
              <Text style={{ color: colors.theme_bg_three, fontFamily: bold, fontSize: 16, backgroundColor: 'red', borderRadius: 10, justifyContent: 'center', textAlign: 'center', position: 'absolute', top: -10, left: 16, width: 20 }}>+</Text>
            }
          </TouchableOpacity> */}
        </View>
        <View style={{ margin: 10 }} />
        <View style={styles.home_style1}>
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
            {banners_list()}
          </ScrollView>
        </View>
        <View style={{ margin: 10 }} />
        <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Our Valuable Services</Text>
        <View style={{ margin: 2 }} />
        <View style={[styles.ban_style1, {}]}>
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
            {services_list()}
          </ScrollView>
        </View>
        <View style={{ margin: 10 }} />
        <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Find the doctor for common symptoms</Text>
        <View style={{ margin: 2 }} />
        <Text style={{ fontSize: 12, color: colors.grey, fontFamily: regular }}>Select your top doctors - 24/7</Text>
        <View style={{ margin: 5 }} />
        <View style={{ flexDirection: 'row' }}>
          <ScrollView horizontal={true} style={{ padding: 10 }} showsHorizontalScrollIndicator={false}>
            {symptoms_first_list()}
            <View style={{ margin: 5 }} />
          </ScrollView>
        </View>
        <View style={{ margin: 5 }} />
        <View style={{ flexDirection: 'row' }}>
          <ScrollView horizontal={true} style={{ padding: 10 }} showsHorizontalScrollIndicator={false}>
            {symptoms_second_list()}
            <View style={{ margin: 5 }} />
          </ScrollView>
        </View>
        <View style={{ margin: 10 }} />
        {hospitals.length > 0 &&
          <View>
            <View style={{ flexDirection: 'row' }}>
              <View style={{ alignSelf: 'flex-start', width: '75%' }}>
                <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Recommended Hospitals</Text>
              </View>
              <View style={{ alignSelf: 'flex-end', width: '25%',marginBottom:10 }}>
                <Text onPress={view_all.bind(this, 'Recommended Hospitals', 1, hospitals)} style={{ fontSize: 12, color: colors.theme_bg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }}>View All</Text>
              </View>
            </View>

            <View style={styles.ban_style1}>
              <ScrollView horizontal={true} style={{ }} showsHorizontalScrollIndicator={false}>
                {show_hospitals()}
                <View style={{ margin: 10 }} />
              </ScrollView>
            </View>
          </View>
        }

        {recommended_doctors.length > 0 &&
          <View>
            <View style={{ flexDirection: 'row' }}>
              <View style={{ alignSelf: 'flex-start', width: '75%' }}>
                <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Recommended Doctors</Text>
              </View>
              <View style={{ alignSelf: 'flex-end', width: '25%',marginBottom:10 }}>
                <Text onPress={view_all.bind(this, 'Recommended Hospitals', 1, hospitals)} style={{ fontSize: 12, color: colors.theme_bg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }}>View All</Text>
              </View>
            </View>
            <View style={styles.ban_style1}>
              <ScrollView horizontal={true} style={{}} showsHorizontalScrollIndicator={false}>
                {show_recommended_doctors()}
                <View style={{ margin: 10 }} />
              </ScrollView>
            </View>
          </View>
        }

        {recommended_doctors.length > 0 &&
          <View>
            <View style={{ flexDirection: 'row' }}>
              <View style={{ alignSelf: 'flex-start', width: '75%' }}>
                <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Top Rated Doctors</Text>
              </View>
              <View style={{ alignSelf: 'flex-end', width: '25%' ,marginBottom:10}}>
                <Text onPress={view_all.bind(this, 'Recommended Hospitals', 1, hospitals)} style={{ fontSize: 12, color: colors.theme_bg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }}>View All</Text>
              </View>
            </View>
            <View style={styles.ban_style1}>
              <ScrollView horizontal={true} style={{}} showsHorizontalScrollIndicator={false}>
                {show_top_rated_doctors()}
                <View style={{ margin: 10 }} />
              </ScrollView>
            </View>
          </View>
        }
        {labs.length > 0 &&
          <View>
            <View style={{ flexDirection: 'row' }}>
              <View style={{ alignSelf: 'flex-start', width: '75%' }}>
                <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold }}>Recommended Labs</Text>
              </View>
              <View style={{ alignSelf: 'flex-end', width: '25%',marginBottom:10 }}>
                <Text onPress={view_all.bind(this, 'Recommended Labs', 4, labs)} style={{ fontSize: 12, color: colors.theme_bg_three, fontFamily: bold, letterSpacing: 0.5, backgroundColor: colors.badge_bg, borderRadius: 10, padding: 3, textAlign: 'center' }}>View All</Text>
              </View>
            </View>
            <View style={styles.ban_style1}>
              <ScrollView horizontal={true} style={{}} showsHorizontalScrollIndicator={false}>
                {show_labs()}
                <View style={{ margin: 10 }} />
              </ScrollView>
            </View>
          </View>
        }
        {vendors.length > 0 &&
          <View>
            <Text style={{ fontSize: 18, color: colors.theme_fg_two, fontFamily: bold,marginBottom:10 }}>Recommended Pharmacies</Text>
            <View style={styles.ban_style1}>
              <ScrollView horizontal={true} style={{ }} showsHorizontalScrollIndicator={false}>
                {show_vendors()}
              </ScrollView>
            </View>
          </View>
        }
        <View style={{ margin: 60 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three,
  },
  header: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#ccc',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '98%',
    backgroundColor: colors.warning_background,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'red'
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: 'grey',
    color: colors.theme_bg_two
  },
  ban_style1: {
    flexDirection: 'row'
  },
  ban_style2: {
    borderRadius: 10
  },
  ban_style3: {
    height: 130,
    width: 170,
    borderRadius: 10,

  },
  home_style1: {
    flexDirection: 'row'
  },
  home_style2: {
    borderRadius: 10

  },
  home_style3: {
    height: 120,
    width: 300,
    borderRadius: 10,
    marginRight: 10,
    padding: 10
  },
});

function mapStateToProps(state) {
  return {
    current_lat: state.current_location.current_lat,
    current_lng: state.current_location.current_lng,
    current_address: state.current_location.current_address,
    current_tag: state.current_location.current_tag,
    address: state.current_location.address,
    sub_total: state.order.sub_total,
    cart_count: state.order.cart_count,
  };
}

const mapDispatchToProps = (dispatch) => ({
  updateAddress: (data) => dispatch(updateAddress(data)),
  updateCurrentAddress: (data) => dispatch(updateCurrentAddress(data)),
  updateCurrentLat: (data) => dispatch(updateCurrentLat(data)),
  updateCurrentLng: (data) => dispatch(updateCurrentLng(data)),
  currentTag: (data) => dispatch(currentTag(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard);