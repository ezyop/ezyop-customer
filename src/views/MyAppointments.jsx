import React, { useState, useEffect } from 'react';
import { StyleSheet,  View, SafeAreaView, Text,  ScrollView, TouchableOpacity, Image } from 'react-native';
import * as colors from '../assets/css/Colors';
import {  api_url, regular, bold, get_booking_requests, img_url,no_data,semibold } from '../config/Constants';
import { useNavigation,  useRoute } from '@react-navigation/native';
import axios from 'axios';
import Moment from 'moment';
import Loader from '../components/Loader';
import Icon, { Icons } from '../components/Icons';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';

const MyAppointments = () => {
  
  const navigation = useNavigation();
  const route = useRoute();
  const [active_state, setActiveState] = useState(1);
  const [is_error, setError] = useState(0);
  const [loading, setLoading] = useState(false);
  const [upcoming, setUpcoming] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [cancelled, setCancelled] = useState([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      my_booking_requests();
    });
    return unsubscribe;
  },[]);

  const appointment_details = (data) =>{
    navigation.navigate("AppointmentDetails", { data : data });
  }

  const my_booking_requests = async() =>{ 
    console.log(api_url + get_booking_requests)
    console.log({ customer_id : global.id })
    setLoading(true);
    await axios({
      method: 'post', 
      url: api_url + get_booking_requests,
      data:{ customer_id : global.id }
    })
    .then(async response => {
      setLoading(false);
      if(response.data.status == 1){
        setUpcoming(response.data.result['upcoming']);
        setCompleted(response.data.result['completed']);
        setCancelled(response.data.result['cancelled']);
      }else{
        setError(1);
      }
    })
    .catch(error => {
      setLoading(false);
      alert('Sorry something went wrong');
    });
  }

  const move_rating = (data) =>{
		navigation.navigate("AppointmentRating",{ data : data });
	}

  const change_active_state = (val) =>{
    setActiveState(val);
  }

  const show_upcoming = () => { 
    if(upcoming.length == 0){
      return(
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', }}>
          {/* Image Section */}
          <View style={{ width: '100%', aspectRatio: 1 }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '100%', height: '100%', resizeMode: 'contain' }} // Ensures proper scaling
            />
          </View>
        
          {/* Text Section */}
          <Text 
            style={{ 
              marginTop: 20, 
              textAlign: 'center', 
              fontFamily: semibold, 
              fontSize: 16 
            }}>
           Sorry no data found...
          </Text>
        </View>
      )
    }else{
      return upcoming.sort((a, b) => b.id - a.id).map((data,i) => {
        return (
          <TouchableOpacity onPress={appointment_details.bind(this,data)} style={{ flexDirection:'row', borderWidth:0.5, borderRadius:10, borderColor:colors.light_grey, padding:10, width:'94%', marginLeft:'3%', marginRight:'3%', backgroundColor:colors.theme_bg_three,margin:5}}>
          <View style={{ width:'20%', alignItems:'center', justifyContent:'center', backgroundColor:colors.light_blue, padding:5, borderRadius:10}}>
            <Text style={{ fontFamily:bold, color:colors.grey, fontSize:20}}>{Moment(data.start_time).format('DD')}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>{Moment(data.start_time).format('MMM')}</Text>
          </View>
          <View style={{ width:'50%', alignItems:'flex-start', paddingLeft:10, justifyContent:'flex-start'}}>
            <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>{data.hospital_name}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>Dr.{data.doctor_name}</Text>
            <View style={{ margin:5 }} />
            <Text style={{ fontSize:14, color:colors.theme_fg_two, fontFamily:bold}} >{data.status_name}</Text>
          </View>
          <View style={{ width:'30%', alignItems:'center', paddingLeft:10, justifyContent:'flex-start'}}>
            <View style={{ width:40, height:40 }}>
              <Image style={{ height: undefined, width: undefined, flex:1, borderRadius:20 }} source={{ uri : img_url + data.hospital_logo }}/>
            </View>
            <View style={{ margin:4 }} />
            <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
              <Icon style={{ fontSize:18 }} type={Icons.Feather} name="clock" color={colors.grey} />
              <View style={{ margin:2 }} />
              <Text style={{ fontSize:16, color:colors.grey, fontFamily:bold}} >{Moment(data.start_time).format('hh:mm A')}</Text>
            </View>
          </View>
        </TouchableOpacity>
        )
      });
    }
  }

  const show_completed = () => { 
    if(completed.length == 0){
      return(
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', }}>
        {/* Image Section */}
        <View style={{ width: '100%', aspectRatio: 1 }}>
          <Image
            source={no_data} // Replace with your image path
            style={{ width: '100%', height: '100%', resizeMode: 'contain' }} // Ensures proper scaling
          />
        </View>
      
        {/* Text Section */}
        <Text 
          style={{ 
            marginTop: 20, 
            textAlign: 'center', 
            fontFamily: semibold, 
            fontSize: 16 
          }}>
         Sorry no data found...
        </Text>
      </View>
      )
    }else{
      return completed.sort((a, b) => b.id - a.id).map((data,i) => {
        return (
          <TouchableOpacity onPress={appointment_details.bind(this,data)} style={{ flexDirection:'row', borderWidth:0.5, borderRadius:10, borderColor:colors.light_grey, padding:10, width:'94%', marginLeft:'3%', marginRight:'3%', backgroundColor:colors.theme_bg_three,margin:5}}>
          <View style={{ width:'20%', alignItems:'center', justifyContent:'center', backgroundColor:colors.light_blue, padding:5, borderRadius:10}}>
            <Text style={{ fontFamily:bold, color:colors.grey, fontSize:20}}>{Moment(data.start_time).format('DD')}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>{Moment(data.start_time).format('MMM')}</Text>
          </View>
          <View style={{ width:'50%', alignItems:'flex-start', paddingLeft:10, justifyContent:'flex-start'}}>
            <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>{data.hospital_name}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>Dr.{data.doctor_name}</Text>
            <View style={{ margin:5 }} />
            <Text style={{ fontSize:14, color:colors.theme_fg_two, fontFamily:bold}} >{data.status_name}</Text>
          </View>
          <View style={{ width:'30%', alignItems:'center', paddingLeft:10, justifyContent:'flex-start'}}>
            <View style={{ width:40, height:40 }}>
              <Image style={{ height: undefined, width: undefined, flex:1, borderRadius:20 }} source={{ uri : img_url + data.hospital_logo }}/>
            </View>
            <View style={{ margin:4 }} />
            <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
              <Icon style={{ fontSize:18 }} type={Icons.Feather} name="clock" color={colors.grey} />
              <View style={{ margin:2 }} />
              <Text style={{ fontSize:16, color:colors.grey, fontFamily:bold}} >{Moment(data.start_time).format('hh:mm A')}</Text>
            </View>  
            <View style={{ margin:4 }} />
              {data.rating == 0 &&
						<TouchableOpacity onPress={move_rating.bind(this,data)} style={{ borderWidth:1, borderRadius:5, backgroundColor:colors.theme_bg, alignItems:'center', justifyContent:'center'}}>
							<Text style={{ fontSize:11, color:colors.theme_fg_three, fontFamily:bold, padding:5, textAlign:"center" }}>Add Ratings</Text>
						</TouchableOpacity>
					}
					{data.rating != 0 &&
						<View style={{ flexDirection:'row', justifyContent:'flex-end', alignItems:'flex-end'}}>
							<Icon type={Icons.Ionicons} name="star" color={colors.warning} style={{ fontSize:15 }} />
							<View style={{ margin:2}} />
							<Text style={{ fontSize:15, color:colors.grey, fontFamily:bold, textAlign:"center"  }}>{data.rating} Rating</Text>
						</View>
					}
            
          </View>
        </TouchableOpacity>
        )
      });
    }
  }

  const show_cancelled = () => { 
    if(cancelled.length == 0){
      return(
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', }}>
          {/* Image Section */}
          <View style={{ width: '100%', aspectRatio: 1 }}>
            <Image
              source={no_data} // Replace with your image path
              style={{ width: '100%', height: '100%', resizeMode: 'contain' }} // Ensures proper scaling
            />
          </View>
        
          {/* Text Section */}
          <Text 
            style={{ 
              marginTop: 20, 
              textAlign: 'center', 
              fontFamily: semibold, 
              fontSize: 16 
            }}>
           Sorry no data found...
          </Text>
        </View>
      )
    }else{
      return cancelled.sort((a, b) => b.id - a.id).map((data,i) => {
        return (
          <TouchableOpacity onPress={appointment_details.bind(this,data)} style={{ flexDirection:'row', borderWidth:0.5, borderRadius:10, borderColor:colors.light_grey, padding:10, width:'94%', marginLeft:'3%', marginRight:'3%', backgroundColor:colors.theme_bg_three,margin:5}}>
          <View style={{ width:'20%', alignItems:'center', justifyContent:'center', backgroundColor:colors.light_blue, padding:5, borderRadius:10}}>
            <Text style={{ fontFamily:bold, color:colors.grey, fontSize:20}}>{Moment(data.start_time).format('DD')}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>{Moment(data.start_time).format('MMM')}</Text>
          </View>
          <View style={{ width:'50%', alignItems:'flex-start', paddingLeft:10, justifyContent:'flex-start'}}>
            <Text style={{ fontFamily:bold, color:colors.theme_fg_two, fontSize:16}}>{data.hospital_name}</Text>
            <Text style={{ fontFamily:regular, color:colors.grey, fontSize:14}}>Dr.{data.doctor_name}</Text>
            <View style={{ margin:5 }} />
            <Text style={{ fontSize:14, color:colors.theme_fg_two, fontFamily:bold}} >{data.status_name}</Text>
            
          </View>
          <View style={{ width:'30%', alignItems:'center', paddingLeft:10, justifyContent:'flex-start'}}>
            <View style={{ width:40, height:40 }}>
              <Image style={{ height: undefined, width: undefined, flex:1, borderRadius:20 }} source={{ uri : img_url + data.hospital_logo }}/>
            </View>
            <View style={{ margin:4 }} />
            <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'center'}}>
              <Icon style={{ fontSize:18 }} type={Icons.Feather} name="clock" color={colors.grey} />
              <View style={{ margin:2 }} />
              <Text style={{ fontSize:16, color:colors.grey, fontFamily:bold}} >{Moment(data.start_time).format('hh:mm A')}</Text>
            </View>
          </View>
        </TouchableOpacity>
        )
      });
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      
      <Loader visible={loading} />
      <View style={{ padding:10 }} />
      <View style={{ flexDirection:'row', padding:10}}>
				<TouchableOpacity onPress={change_active_state.bind(this,1)} style={[active_state == 1 ? styles.segment_active_bg : styles.segment_inactive_bg]}>
					<Text style={[active_state == 1 ? styles.segment_active_fg : styles.segment_inactive_fg]}>Upcoming</Text>
				</TouchableOpacity>
        <TouchableOpacity onPress={change_active_state.bind(this,2)} style={[active_state == 2 ? styles.segment_active_bg : styles.segment_inactive_bg]}>
					<Text style={[active_state == 2 ? styles.segment_active_fg : styles.segment_inactive_fg]}>Completed</Text>
				</TouchableOpacity>
        <TouchableOpacity onPress={change_active_state.bind(this,3)} style={[active_state == 3 ? styles.segment_active_bg : styles.segment_inactive_bg]}>
					<Text style={[active_state == 3 ? styles.segment_active_fg : styles.segment_inactive_fg]}>Cancelled</Text>
				</TouchableOpacity>
			</View>
      <View style={{ margin:10 }} />
      
      <ScrollView  style={{ padding:5 }} showsVerticalScrollIndicator={false}>
      <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
        <ContentLoader 
          avatar
          aShape='square'
          aSize={20}
          pRows={2}
          pHeight={[8, 8, 20]}
          pWidth={['90%', 70, 100]}
          listSize={5}
          loading={loading}>
        {active_state == 1 &&
          show_upcoming()
        }
        {active_state == 2 &&
          show_completed()
        }
        {active_state == 3 &&
          show_cancelled()
        }
        </ContentLoader>
        </Animatable.View>

      </ScrollView>
      
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.theme_bg_three,

  },
  segment_active_bg:{ width:'32%', alignItems:'center', justifyContent:'center', backgroundColor:colors.theme_bg, padding:10, borderRadius:10},
  segment_inactive_bg:{ width:'32%', alignItems:'center', justifyContent:'center', padding:10},
  segment_active_fg:{ fontFamily:bold, color:colors.theme_fg_three, fontSize:16 },
  segment_inactive_fg:{ fontFamily:bold, color:colors.grey, fontSize:16 }

});

export default MyAppointments;