import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, FlatList } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, bold, customer_privacy_policy, api_url, customer_terms_and_condition } from '../config/Constants';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import ContentLoader from "react-native-easy-content-loader";
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';

const TermsAndCondition = () => {
    const navigation = useNavigation();
    const [privacy_result, setPrivacyResult] = useState([]);
    const [loading, setLoading] = useState('false');

    useEffect(() => {
        get_privacy();
    }, []);

    const get_privacy = async () => {
        console.log(api_url + customer_terms_and_condition, { user_type: global.user_type })
        setLoading(true);
        axios({
            method: 'post',
            url: api_url + customer_terms_and_condition,
            data: { user_type: global.user_type }
        })
            .then(async response => {
                setLoading(false);
                setPrivacyResult(response.data.data);
            })
            .catch(error => {
                console.log(error)
                setLoading(false);
                alert('Sorry something went wrong')
            });
    }

    const renderItem = ({ item }) => (
        <Animatable.View
            animation="zoomIn" // Animation effect
            duration={500} // Duration of the animation
        >
            <View>
                <View style={{ justifyContent: 'center', alignItems: 'flex-start', padding: 10, }}>
                    <Text style={{ color: colors.theme_fg_two, fontFamily: bold, fontSize: 18 }}>{item.title}</Text>
                    <View style={{ margin: 10 }} />
                    <Text style={{ color: colors.grey, fontFamily: regular, fontSize: 14 }}>{item.description}</Text>
                </View>
            </View>
        </Animatable.View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar />
            <View style={{ margin: 10 }} />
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
                    data={privacy_result}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                />
            </ContentLoader>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.theme_bg_three,
        justifyContent: 'flex-start'
    },
    logo: {
        height: 120,
        width: 120,
    },

});

export default TermsAndCondition;
