import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, FlatList, Image } from 'react-native';
import Icon, { Icons } from '../components/Icons';
import * as colors from '../assets/css/Colors';
import { regular, customer_get_faq, api_url, img_url,no_data,semibold } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';
import { StatusBar } from '../components/StatusBar';

const FaqCategories = () => {
  const navigation = useNavigation();
  const [faq_category_list, setFaqCategoryList] = useState([]);
  const [loading, setLoading] = useState('false');

  const faq_question = (data) => {
    navigation.navigate("Faq", { data: data})
  }
 

  useEffect(() => {
    get_faq_category(); 
  },[]);

  const get_faq_category = async() => {
    setLoading(true);
    axios({
    method: 'post', 
    url: api_url + customer_get_faq,
    data:{user_type:global.user_type},
    })
    .then(async response => {
      setLoading(false);
      setFaqCategoryList(response.data.result);
    })
    .catch(error => {
      setLoading(false);
      alert('Sorry something went wrong')
    });
  }

  const renderItem = ({ item }) => (
    <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      > 
    <TouchableOpacity onPress={faq_question.bind(this,item)}>
      <View style={{ flexDirection:'row',borderBottomWidth:1, borderColor:colors.light_grey, paddingTop:15, paddingBottom:15}}>
        <View style={{ width:'15%',justifyContent:'center', alignItems:'center'}}>
          <View style={{ width: 30, height:30, }}>
            <Image style= {{ height: undefined,width: undefined,flex: 1 }} source={{ uri: img_url + item.icon }} />
          </View> 
        </View>  
        <View style={{ width:'80%', justifyContent:'center', alignItems:'flex-start'}}>
          <Text style={{ fontFamily:regular, fontSize:16, color:colors.theme_fg_two}}>{item.category_name}</Text>
          <View style={{ margin:3 }} />
          <Text style={{ fontFamily:regular, fontSize:10, color:colors.grey}}>{item.description}</Text>   
        </View>
        <View style={{ width:'5%',justifyContent:'center', alignItems:'flex-end'}}>
          <Icon type={Icons.Ionicons} name="chevron-forward-outline" color={colors.light_grey} style={{ fontSize:15 }} />
        </View>  
      </View>
    </TouchableOpacity>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
    	<ScrollView style={{paddingHorizontal:10}} showsVerticalScrollIndicator={false}>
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
            data={faq_category_list}
            renderItem={renderItem}
            keyExtractor={item => item.id}
          />
        </ContentLoader>
        {faq_category_list.length == 0 && 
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
         }
	    </ScrollView>
    </SafeAreaView>  
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:colors.theme_bg_three,
  },
});

export default FaqCategories;
