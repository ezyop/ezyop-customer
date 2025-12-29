import React from 'react';
import { StatusBar as Sb } from 'react-native';

export function StatusBar(props){
	return <Sb
	    barStyle = "dark-content"
	    hidden = {false}
	    backgroundColor ="transparent"
	    translucent = {false}
	    networkActivityIndicatorVisible = {true}
	 />
}

