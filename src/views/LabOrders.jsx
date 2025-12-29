import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, FlatList, Image } from 'react-native';
import * as colors from '../assets/css/Colors';
import { bold, regular, api_url, customer_lab_pending_orders, img_url, no_data,semibold } from '../config/Constants';
import { useNavigation } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import axios from 'axios';
import Loader  from '../components/Loader';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';

const LabOrders = () => { 
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [pending_list, setPendingList] = useState([]); 

  const order_details = (order_id) =>{
    navigation.navigate("LabOrderDetails",{order_id:order_id})
  }

  useEffect(() => {
    get_pending_list();
  },[]);

  const get_pending_list = async() => {
    setLoading(true);
    console.log(api_url + customer_lab_pending_orders)
    console.log({ customer_id:global.id })
    await axios({
      method: 'post', 
      url: api_url + customer_lab_pending_orders,
      data:{ customer_id:global.id }
    })
    .then(async response => {
      setLoading(false);
      setPendingList(response.data.result);
    })
    .catch( async error => {
      setLoading(false);
      alert('Sorry something went wrong')
    });
  }

  const renderItem = ({ item }) => (  
    <TouchableOpacity style={styles.box} onPress={order_details.bind(this,item.id)} activeOpacity={1}>
      <DropShadow
                style={{
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 0,
                    height: 0,
                    margin:10
                    },
                  shadowOpacity: 0.2,
                  shadowRadius: 5,
                }}
      >
      <View style={{ borderRadius:10, backgroundColor:colors.theme_fg_three}}>
        <View style={{ width:'100%', borderWidth:1,borderColor:colors.theme_fg_three, backgroundColor:colors.theme_fg_three, padding:10, borderRadius:10}}>
          <View style={{ flexDirection:'row' }}>
            <View style={{ width:'20%', alignItems:'flex-start', justifyContent:'center'}}>
              <View style={{ height: 50, width: 50 }} >
                <Image style={{ height: undefined, width: undefined, flex:1 }} source={{uri: img_url+item.lab_image }}/>
              </View> 
            </View> 
            <View style={{ width:'80%', alignItems:'flex-start', justifyContent:'center'}}>
              <Text style={{ fontFamily:bold, fontSize:14, color:colors.theme_fg_two}}>{ item.lab_name }</Text>
              <View style={{ margin:1 }} />
              <Text style={{ fontFamily:regular, fontSize:12, color:colors.grey}}>{ item.address }</Text>
              <View style={{ margin:3 }} />
              <Text style={{ fontFamily:regular, fontSize:12, color:colors.grey}}>#Order ID -{ item.id }</Text>
            </View>
          </View>
          <View style={{ margin:5 }} />
          <View style={{ borderBottomWidth:1, borderColor:colors.light_grey}} /> 
          <View style={{ margin:5 }} />
          <View style={{ flexDirection:'row' }}>
            <Text style={{ fontFamily:bold, fontSize:12, color:colors.theme_fg_two }}>Patient Name :</Text>
            <View style={{ margin:2 }} /> 
            <Text style={{ fontFamily:regular, fontSize:12, color:colors.grey}}>{ item.patient_name }</Text>
          </View>
          <View style={{ margin:5 }} />
          <View style={{ flexDirection:'row', width:'100%'}}>
            <Text style={{ fontFamily:bold, fontSize:12, color:colors.theme_fg_two }}>Collective Person :</Text>
            <View style={{ margin:2 }} /> 
            {item.collective_person == 0 ?
              <Text style={{ fontFamily:regular, fontSize:12, color:colors.grey}}>Person will be assigned soon.</Text>
              :
              <Text style={{ fontFamily:regular, fontSize:12, color:colors.grey}}>{ item.collective_person_name }</Text>
            }
          </View>
        </View>
        <View style={{ width:'90%', flexDirection:'row', padding:5, marginLeft:'5%'}}>
          <View style={ styles.button }>
            <Text style={{ fontSize:12, color:colors.theme_fg_three, fontFamily:bold}}>{item.status_for_customer}</Text>
          </View>
          <View style={{ margin:'1%' }}/>
        </View>
        <View style={{ margin:5 }} /> 
        </View>
        </DropShadow>
      <View style={{ margin:10 }} />
    </TouchableOpacity>
);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
    <Loader visible={loading}/>
      <ScrollView showsVerticalScrollIndicator={false}>
      <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
        {pending_list.length == 0 ?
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
          :
          <ContentLoader 
		        avatar
		        aShape='square'
		        aSize={20}
		        pRows={2}
		        pHeight={[8, 8, 20]}
		        pWidth={['90%', 70, 100]}
		        listSize={5}
		        loading={loading}>
          <FlatList
            data={pending_list}
            renderItem={renderItem}
            keyExtractor={item => item.id}
          />
          
          </ContentLoader>
        }
        <View style={{ margin:5 }} />
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>   
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent:'flex-start',
    backgroundColor:colors.theme_fg_three
  },
  image_style:{
    width:70,
    height:70,
    borderRadius:10,
    borderWidth:1,
    borderColor:colors.theme_fg
  },
  box: {
    marginLeft:10,
    marginRight:10,
    marginTop:10
  },
   pickup_location:{ 
    fontSize:12, 
    color:colors.grey, 
    fontFamily:bold,
    marginLeft:5 
  },
  drop_location:{ 
    fontSize:12, 
    color:colors.grey, 
    fontFamily:bold,
    marginLeft:5  
  },
  button: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor:colors.theme_bg,
    width:'100%',
    borderWidth:1
  },
   button1: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor:colors.theme_fg,
    width:'49%',
    borderWidth:1
  },
});


export default LabOrders;
