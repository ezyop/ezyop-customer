import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View, Image, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import * as colors from '../assets/css/Colors';
import { bold, regular, api_url, customer_get_blog, img_url, semibold,no_data } from '../config/Constants';
import Loader from '../components/Loader';
import axios from 'axios';
import Moment from 'moment';
import { useNavigation, useRoute } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';

const Blog = (props) => {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  useEffect(() => {
    get_blog();
  },[]);

  const get_blog = async() => {
    setLoading(true);
    await axios({
      method: 'get', 
      url: api_url + customer_get_blog,
      data:{lang:global.lang}
    })
    .then(async response => {
      setLoading(false);
      if(response.data.status == 1){
        setData(response.data.result)
      }
    })
    .catch( async error => {
      setLoading(false);
      alert('Sorry something went wrong')
    });
  }

  const blog_details = (data) =>{
    navigation.navigate("BlogDetails", {data:data});
  }

  return (
    <SafeAreaView style={{ backgroundColor:colors.theme_fg_three, flex:1 }}>
      <StatusBar/>
      <Loader visible={loading} />
      <ScrollView style={{ padding:10 }} showsVerticalScrollIndicator={false}> 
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
        <FlatList
          data={data}
          renderItem={({ item,index }) => (
            <TouchableOpacity activeOpacity={1} onPress={blog_details.bind(this,item)}>
               <DropShadow
               style={{
				       margin:10, 
                shadowColor: "#000",
                shadowOffset: {
                    width: 0,
                    height: 0,
                    },
                shadowOpacity: 0.1,
                shadowRadius: 5,
                }}
                >   
                    <View style={{ padding:10, borderRadius:10, backgroundColor:colors.theme_fg_three}}>
                    <View style={{ width:'100%',height:150 }}>
                        <Image style={{ height: undefined, width: undefined, borderRadius:10, flex:1 }} source={{uri: img_url+item.image}} />
                    </View> 
                    <View style={{ margin:5 }} /> 
                    <Text style={{ fontFamily:bold, fontSize:14, color:colors.theme_fg_two}}>{item.title}</Text>
                    <View style={{ margin:2}}/>
                    <Text style={styles.justnow}>{Moment(item.created_at).fromNow() }</Text>
                    <View style={{ margin:2}}/>
                    <Text style={styles.coupon_description} ellipsizeMode='tail' numberOfLines={2}>{item.description}</Text>
                    
                    </View>
                </DropShadow>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: "30%" }} 
        />
        {data.length == 0 && 
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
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
           Blog list is empty...
          </Text>
        </View>
         }
         </ContentLoader>
         </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Blog;

const styles = StyleSheet.create({
  coupon_title:{ fontSize:14, fontFamily:bold, color:colors.theme_fg_two },
  coupon_description:{ color:colors.theme_fg_two, fontSize:12, fontFamily:regular },
  justnow:{ color:colors.theme_fg_two, fontSize:11, fontFamily:regular },
  header:{

  }
});
