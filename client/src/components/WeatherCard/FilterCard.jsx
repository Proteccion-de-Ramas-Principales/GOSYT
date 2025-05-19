import {useState} from 'react';
import './FilterCard.css'
import PropTypes from 'prop-types'

import { FcCamera,  FcBusinessman, FcGoodDecision } from "react-icons/fc";
import { handleDelete, handleUpdate } from '../../service/api';


export const FilterCard = ({filter, onDelete}) => {

  const [editMode, setEditMode] = useState(false);
  const [formValues, setFormValues] = useState({...filter});
    
    if(!filter || filter.length === 0){
        console.log("no hay datos")
        return null;
    }

    const {_id, nombre, apellido, edad} = filter;

    const handleDeleteUser = () => {
      handleDelete(_id, onDelete); 
    };


    const handleInputChange = (e) => {
      const {name, value} = e.target;
      setFormValues({
        ...formValues,
        [name]: value,
      });
    };

    const handleUpdateUser = () =>{
      handleUpdate(_id, formValues, setEditMode, setFormValues);
    }


    return (  
              console.log('weather', filter),
              console.log('aptualizado', formValues),
          <>
              {
                editMode ? (
                  <form  onSubmit={(e) => { e.preventDefault(); handleUpdateUser(filter._id)}} className="container-form-edit">
                      <h1>Actualizar</h1>
                      <div className='form'>
                          <div className="input-container">
                            <FcBusinessman  className='input-icon' />
                            <input 
                            onChange={handleInputChange}
                            value={formValues.nombre}
                            type="text"  className='icon-input' placeholder='Nombre' name='nombre'/>
                          </div>
                          <div className="input-container">
                            <FcBusinessman className='input-icon'/>
                            <input
                            onChange={handleInputChange}
                            value={formValues.apellido}
                            type="text" className='icon-input' placeholder='Apellido' name='apellido'
                      
                          />
                          </div>
                          <div className="input-container">
                            <FcGoodDecision className='input-icon' />
                            <input 
                            onChange={handleInputChange} 
                            value={formValues.edad}
                            type="number" className='icon-input'  placeholder='Edad' name='edad'/>
                          </div>
                          <div className="input-container">
                            <FcCamera className='input-icon' />
                            <input 
                            onChange={(e) => setFormValues({...formValues, image: e.target.files[0]})}
                            type="file" className='icon-input'  placeholder='imagen' name='image'/>
                          </div>
                              <div className='btn-section'>
                                <button className='btn-play btn-update' type='submit'>Actualizar</button>
                                <button className='btn-play btn-cancel' onClick={() => setEditMode(false)}>Cancelar</button>
                              </div>
                      </div>
                    </form> 
                ):(
                  <div key={_id} className='card-section' id={_id}>
                    {  
                      filter.image && filter.image.secure_url ? (
                        <img src={filter.image.secure_url} alt={filter.nombre} />
                      ): (

                          <img src='avatar.png' alt={`${nombre} ${apellido}`} />  

                      )
                    }
                    {
                      <>
                          <h5 className='name'>Nombre: {nombre}</h5>
                          <p className='email'>Apellido: {apellido}</p> 
                          <p className='description'>Edad: {edad}</p>
                          <div className='btn-section'>
                            <button className='btn btn-edit' onClick={() => setEditMode(true)}>Editar</button>
                            <button className='btn btn-delete' onClick={handleDeleteUser}>Eliminar</button>
                          </div>
                      </>
                    }
                  </div>
                )
              }
          </> 
      )
    }      

FilterCard.propTypes = {
  filter: PropTypes.shape({
    _id: PropTypes.string,
    nombre: PropTypes.string,
    apellido: PropTypes.string,
    edad: PropTypes.number,
    length: PropTypes.number,
    secure_url: PropTypes.string,
    image: PropTypes.shape({
      secure_url: PropTypes.string,
      file: PropTypes.any
    })
  }).isRequired,
  onDelete: PropTypes.func,
  handleSubmitGetUsario: PropTypes.func.isRequired
}