import { TextInput, TextInputProps } from "react-native";
import { styles } from "./styles";

export function Input({...rest}: TextInputProps){
    return (
    <TextInput style={styles.contanier} placeholderTextColor= "#74798B" {...rest} />
    )
}