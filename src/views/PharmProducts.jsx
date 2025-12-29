import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, Image, TouchableOpacity, FlatList, Alert } from 'react-native';
import * as colors from '../assets/css/Colors';
import { regular, bold, api_url, pharmacy_products, img_url } from '../config/Constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import DropShadow from "react-native-drop-shadow";
import UIStepper from 'react-native-ui-stepper';
import axios from 'axios';
import Loader from '../components/Loader';
import { connect } from 'react-redux';
import { updatePharmId, reset, addToCart, updateSubtotal } from '../actions/PharmOrderActions';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from '../components/StatusBar';
import * as Animatable from 'react-native-animatable';
import Icon, { Icons } from '../components/Icons';



const PharmProducts = (props) => {
  const route = useRoute();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [category_id, setCategoryId] = useState(route.params.category_id);
  const [sub_category_id, setSubCategoryId] = useState(route.params.sub_category_id);
  const [pharm_id, setPharmId] = useState(route.params.pharm_id);
  const [products, setProducts] = useState([]);
  const [view_value, setViewValue] = useState(true);
  const [quantities, setQuantities] = useState({});

  const setValue = (value) => {
    // do something with value
  }

  useEffect(() => {
    get_products();
  }, []);

  const check_vendor = async () => {
    if (props.pharm_id == pharm_id || props.pharm_id == undefined) {
      setViewValue(true);
      return true;
    } else {
      setViewValue(false);
      Alert.alert(
        "Reset !",
        "You are select products from another pharmacies. Can we remove existing items from cart?",
        [
          {
            text: "Cancel",
            onPress: () => { return false; },
            style: "cancel"
          },
          {
            text: "OK", onPress: async () => {
              await props.reset();
              props.updatePharmId(pharm_id);
              this.setState({ view_value: false });
              alert('Now you can add products');
              return true;
            }
          }
        ],
        { cancelable: false }
      );

    }
  }

  const add_to_cart = async (
    qty,
    item_id,
    item_name,
    price,
    item_image,
    unit,
    tax_value,
    quantity
  ) => {
    // props.reset();
    // return;

    if (check_vendor()) {
      let cart_items = await props.cart_items;
      let old_item_details = await cart_items[
        props.cart_items.findIndex((x) => x.product_id == item_id)
      ];
      let sub_total = await parseFloat(props.sub_total);
      console.log(props.sub_total);
      let total_price = await parseFloat(qty * price);
      if (old_item_details != undefined && total_price > 0) {
        let final_price =
          (await parseFloat(total_price)) - parseFloat(old_item_details.price);
        sub_total = (await parseFloat(sub_total)) + parseFloat(final_price);
      } else if (total_price > 0) {
        let final_price = await parseFloat(qty * price);
        sub_total = (await parseFloat(sub_total)) + parseFloat(final_price);
      }
      if (qty > 0) {
        let item = await {
          product_id: item_id,
          product_name: item_name,
          unit: unit,
          qty: qty,
          price_per_item: parseFloat(price),
          price: parseFloat(qty * price),
          image: item_image,
          tax: tax_value * qty,
          product_tax: tax_value,
          quantity: quantity,
        };
        console.log("item", item);
        if (old_item_details != undefined) {
          cart_items[
            props.cart_items.findIndex((x) => x.product_id == item_id)
          ] = await item;
        } else {
          await cart_items.push(item);
        }

        const st_items = cart_items.filter((el) => Object.keys(el).length);
        await store_data(st_items, sub_total.toFixed(2), pharm_id);
        await props.addToCart(st_items);
        await props.updateSubtotal(sub_total.toFixed(2));
        console.log(sub_total);
        await props.updatePharmId(pharm_id);
      } else {
        delete cart_items[
          props.cart_items.findIndex((x) => x.product_id == item_id)
        ];
        const st_items = cart_items.filter((el) => Object.keys(el).length);
        sub_total = parseFloat(sub_total) - parseFloat(price);
        await store_data(st_items, sub_total.toFixed(2), pharm_id);
        await props.addToCart(st_items);
        await props.updateSubtotal(sub_total);
      }
    }
  };

  const store_data = async (cart_items, sub_total, pharm_id) => {
    try {
      await AsyncStorage.setItem('cart_items', JSON.stringify(cart_items));
      await AsyncStorage.setItem('sub_total', sub_total.toString());
      await AsyncStorage.setItem('pharm_id', pharm_id.toString());
    } catch (e) {
      alert(e);
    }
  }
  const get_products = async () => {
    setLoading(true);
    await axios({
      method: 'post',
      url: api_url + pharmacy_products,
      data: { vendor_id: pharm_id, sub_category_id: sub_category_id }
    })
      .then(async response => {
        console.log(response.data.result);

        const productsData = response.data.result;
        setProducts(productsData);

        // ✅ Initialize quantities state for each product
        const initialQuantities = {};
        productsData.forEach((item) => {
          const existingQty = props.cart_items.find(x => x.product_id == item.id)?.qty || 0;
          initialQuantities[item.id] = existingQty;
        });
        setQuantities(initialQuantities); // <- this line sets local control

        setLoading(false);
      })
      .catch(error => {
        alert('Sorry something went wrong');
        setLoading(false);
      });
  }


  const view_cart = () => {
    if (global.id == 0) {
      navigation.navigate("CheckPhone")
    } else {
      navigation.navigate("PharmCart");
    }
  }

  const navigate_product_details = (data) => {
    navigation.navigate('PharmProductDetails', { data: data, pharm_id: pharm_id })
  }

  const renderItem = ({ item }) => (
    <DropShadow
      style={{
        width: '50%',
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 0,
        },
        shadowOpacity: 0.2,
        shadowRadius: 3,
      }}
    >
      <View style={{ padding: 10, margin: 8, borderRadius: 10, backgroundColor: colors.theme_fg_three, alignItems: 'center', justifyContent: 'center' }}>
        <TouchableOpacity activeOpacity={1} onPress={navigate_product_details.bind(this, item)} style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Image source={{ uri: img_url + item.image }} style={{ height: 75, width: 75 }} />
          <View style={{ margin: 5 }} />
          <Text numberOfLines={1} style={{ fontSize: 12, color: colors.theme_fg_two, fontFamily: regular }}>{item.product_name} ({item.unit})</Text>
          <View style={{ margin: 5 }} />
          <View style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
            {item.marked_price > 0 &&
              <Text style={{ textDecorationLine: 'line-through', fontSize: 12, color: colors.theme_fg_two, fontFamily: regular, marginRight: 10 }}>{global.currency}{item.marked_price}</Text>
            }
            <Text style={{ fontSize: 14, color: colors.theme_fg, fontFamily: bold }}>{global.currency}{item.price}</Text>
          </View>
        </TouchableOpacity>

        <View style={{ margin: 5 }} />
        <View style={{ borderWidth: 1, borderColor: colors.theme_fg, borderRadius: 10, padding: 4, }}>
          {item.quantity == 0 ? (
            <View style={{ alignItems: "center", justifyContent: "center", width: 70, height: 25 }}>
              <Text style={{ fontSize: 10, color: "#d13569ff", fontFamily: regular }}>Out of stock</Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row", width: 70, height: 25, borderRadius: 7, borderWidth: 1, borderColor: colors.theme_fg_three, alignItems: "center", justifyContent: "space-between", paddingHorizontal: 5 }}>
              <TouchableOpacity style={{ width: 15, height: 15, alignItems: "center", justifyContent: "center" }}
                onPress={() => {
                  let value = props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)] ? props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)].qty - 1 : 0;
                  if (value < 0) return;
                  if (value > item.quantity) { Alert.alert("Limit Reached", `Only ${item.quantity} item(s) available.`); return; }
                  setQuantities(prev => ({ ...prev, [item.id]: value }));
                  add_to_cart(value, item.id, item.product_name, item.price, item.image, item.unit, item.tax, item.quantity);
                }}>
                <Icon type={Icons.FontAwesome} name="minus" style={{ color: colors.theme_bg, fontSize: 12 }} />
              </TouchableOpacity>
              <Text style={{ fontSize: 12, color: colors.theme_fg, fontFamily: bold }}>
                {props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)] ? props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)].qty : 0}
              </Text>
              <TouchableOpacity style={{ width: 15, height: 15, alignItems: "center", justifyContent: "center" }}
                onPress={() => {
                  let value = props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)] ? props.cart_items[props.cart_items.findIndex(x => x.product_id == item.id)].qty + 1 : 1;
                  if (value > item.quantity) { Alert.alert("Limit Reached", `Only ${item.quantity} item(s) available.`); return; }
                  setQuantities(prev => ({ ...prev, [item.id]: value }));
                  add_to_cart(value, item.id, item.product_name, item.price, item.image, item.unit, item.tax, item.quantity);
                }}>
                <Icon type={Icons.FontAwesome} name="plus" style={{ color: colors.theme_bg, fontSize: 12 }} />
              </TouchableOpacity>
            </View>
          )}
        </View>
        <View style={{ margin: 5 }} />
        <Text numberOfLines={1} style={{ fontSize: 11, color: colors.grey, fontFamily: regular }}>{item.description}</Text>
      </View>
    </DropShadow>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />
      <Loader visible={loading} />
      {products.length > 0 ? (
        <FlatList showsVerticalScrollIndicator={false}
          data={products}
          style={{ margin: 7 }}
          numColumns={2}
          columnWrapperStyle={styles.row}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 109 }} // bottom spacing inside list
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: bold, color: colors.theme_fg_two, fontSize: 16 }}>
            Sorry no data found
          </Text>
        </View>
      )}

      {props.cart_count > 0 &&
        <TouchableOpacity activeOpacity={1} onPress={view_cart} style={{ height: 40, position: 'absolute', bottom: 10, width: '100%', backgroundColor: colors.theme_bg, padding: 10, alignItems: 'center', justifyContent: 'center', width: '90%', marginLeft: '5%', borderRadius: 10 }}>
          <Text style={{ fontFamily: bold, color: colors.theme_fg_three, fontSize: 16 }}>
            View Cart ({props.cart_count})
          </Text>
        </TouchableOpacity>
      }
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.theme_bg_three,
  },
  row: {
    flex: 1,
    justifyContent: "space-around"
  }
});

function mapStateToProps(state) {
  return {
    pharm_id: state.order.pharm_id,
    cart_items: state.order.cart_items,
    cart_count: state.order.cart_count,
    sub_total: state.order.sub_total,
    delivery_charge: state.order.delivery_charge,
    current_lat: state.current_location.current_lat,
    current_lng: state.current_location.current_lng,
  };
}

const mapDispatchToProps = (dispatch) => ({
  addToCart: (data) => dispatch(addToCart(data)),
  updateSubtotal: (data) => dispatch(updateSubtotal(data)),
  updatePharmId: (data) => dispatch(updatePharmId(data)),
  reset: () => dispatch(reset()),
});

export default connect(mapStateToProps, mapDispatchToProps)(PharmProducts);

