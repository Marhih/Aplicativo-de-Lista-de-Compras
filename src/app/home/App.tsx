import {useState, useEffect} from "react";
import { Text, View, Image, TouchableOpacity, FlatList, Alert } from 'react-native';
import{styles} from "./styles";

import { Input } from '@/components/Input';
import {Button} from "@/components/Button"

import { Filter } from '@/components/Filter';
import { FilterStatus } from '@/types/FilterStatus';
import { Item } from '@/components/Item';
import { ItemStorage, itemsStorage } from "@/storage/itemsStorage";

const FILTER_STATUS: FilterStatus[] = [FilterStatus.PENDING, FilterStatus.DONE]
const ITEMS = [
  {id: "1", status:FilterStatus.DONE, description: "1 pacote de café"},
  {id: "2", status:FilterStatus.PENDING, description: "3 pacote de macarrão"},
  {id: "3", status:FilterStatus.DONE, description: "2 cebolas"},
]

export default function App() {
  const [filter, setFilter] = useState(FilterStatus.PENDING)
  const [description, setDescription] = useState("")
  const [items, setItems] = useState<ItemStorage[]>([])

  async function handleAdd(){
    if(!description.trim()){
      return Alert.alert("Adicionar", "Informe o nome do produto para adicionar")
    }

    const newItem = {
      id: Math.random().toString(36).substring(2), 
      description,
      status: FilterStatus.PENDING,
    }

    await itemsStorage.add(newItem)
    await itemByStatus()

    Alert.alert("Adicionado", `Adicionado ${description}`)
    setDescription("")
    setFilter(FilterStatus.PENDING)
  }

  async function itemByStatus(){
    try{
      const response = await itemsStorage.getByStatus(filter)
      setItems(response)
    }catch(error){
      console.log(error)
      Alert.alert("Erro", "Não foi possível achar items")
    }
  }
  
  async function handleRemove(id: string) {
    try {
      await itemsStorage.remove(id)
      await itemByStatus()
    } catch (error) {
      console.log(error)
      Alert.alert("Remover", "Não foi possível remover item.")
    }
  }

  function handleClear()  {
    Alert.alert("Limpar", "Deseja limpar lista de compras?", [
      {text: "Não", style: "cancel"},
      {text: "Sim", onPress: () => onClear()},
    ])
  }

  async function onClear() {
    try {
      await itemsStorage.clear()
      setItems([])
    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possível limpar lista")
    }
  }

  async function handleToggleItemsStatus(id: string) {
    try {
      await itemsStorage.toggleStatus(id)
      await itemByStatus()
    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possível alterar o status")
    }
  }

  useEffect(() => {
    itemByStatus()
  }, [filter])

  return (
    <View style={styles.container}>
      <Image source={require("@/app/assets/logo.png")} style={styles.logo}/>
      
      <View style={styles.form}>
        <Input 
          placeholder="O que você precisa comprar?"
          onChangeText={setDescription}
          value={description}
        />
        <Button title='Entrar' onPress={handleAdd}/>
      </View>
     
     //! Status da lista  
      <View style={styles.content}>
        
        <View style={styles.header}>
          {FILTER_STATUS.map((status)=> (
          <Filter 
            key={status} 
            status={status} 
            isActive = {status === filter}
            onPress={() => setFilter(status)}
          />
          ))}

          //!Botão de limpar lista
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.clearText}>Limpar</Text>
          </TouchableOpacity>

        </View>
        
        //!lista de items da compra
        <FlatList 
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({item}) => (
            <Item
              data={item}
              onStatus={() => handleToggleItemsStatus(item.id)}
              onRemove={() => handleRemove(item.id)} 
            />
          )}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator}/>}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => <Text style={styles.empty}>Nenhum item aqui</Text>}
        />
        //! Fecha lista de items da compra
      
      </View>
    </View>
  );
}

