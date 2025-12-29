import React, { useState } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import Icon, { Icons } from '../components/Icons';
import * as colors from '../assets/css/Colors';
import { regular } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from '../components/StatusBar';
import ContentLoader from "react-native-easy-content-loader";
import * as Animatable from 'react-native-animatable';

const Faq = () => {
  const navigation = useNavigation();
    const route = useRoute();
    const [faq_question, setFaqQuestion] = useState(route.params.data);
    const [loading, setLoading] = useState('false');

  const faq_details = (data) => {
    navigation.navigate("FaqDetails", { data: data })
  }

  const renderItem = ({ item }) => (
    <Animatable.View
        animation="zoomIn" // Animation effect
        duration={500} // Duration of the animation
      >
    <TouchableOpacity onPress={faq_details.bind(this,item)}>
      <View style={{ flexDirection:'row',borderBottomWidth:1, borderColor:colors.light_grey, paddingTop:15, paddingBottom:15}}>
        <View style={{ width:'90%', justifyContent:'center', alignItems:'flex-start'}}>
          <Text style={{ fontFamily:regular, fontSize:14, color:colors.grey}}>{item.question}</Text>
        </View>
        <View style={{ width:'10%',justifyContent:'center', alignItems:'flex-end'}}>    
          <Icon type={Icons.Ionicons} name="chevron-forward-outline" color={colors.light_grey} style={{ fontSize:25 }} />
        </View>  
      </View>
    </TouchableOpacity>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
    	<ScrollView style={{padding:10}} showsVerticalScrollIndicator={false}>
        <FlatList
          data={faq_question.data}
          renderItem={renderItem}
          keyExtractor={item => item.id}
        />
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

export default Faq;
