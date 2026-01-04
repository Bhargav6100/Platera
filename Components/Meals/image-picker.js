'use client'
import Image from 'next/image';
import classes from './image-picker.module.css';
import { useRef,useState } from 'react';
export default function ImagePicker({label,name}){
  const [pickedImage,setPickedImage] = useState();
    const imagePickerRef=useRef();
    function clickPicker(){
      imagePickerRef.current.click();
   } 
   function handleImageChange(event){
    const file = event.target.files[0]

    if(!file){
        setPickedImage(null)
        return
    }
    const fileReader = new FileReader();
    fileReader.onload=()=>{
        setPickedImage(fileReader.result);
    };
    fileReader.readAsDataURL(file);
   }
    return<div className={classes.picker}>
     <label htmlFor={name}>{label}</label>
     <div className={classes.controls}>
        <div className={classes.preview}>
            {!pickedImage && <p>No Image picked yet</p>}
            {pickedImage && <Image src={pickedImage} alt="image selected by user" fill></Image>}
        </div>
     <input required className={classes.input}
     type='file' id={name} ref={imagePickerRef} onChange={handleImageChange} accept='image/png, image/jpeg' name={name}></input> 
     <button className={classes.button} type='button' onClick={clickPicker}>Pick an Image</button> 
    </div>
    </div>
}