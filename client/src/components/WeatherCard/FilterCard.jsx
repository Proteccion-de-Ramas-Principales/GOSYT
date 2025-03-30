import {useState} from 'react';
import './FilterCard.css'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2';
import { FcCamera,  FcBusinessman, FcGoodDecision } from "react-icons/fc";


export const FilterCard = ({filter, onDelete, handleSubmitGetUsario}) => {

  const [editMode, setEditMode] = useState(false);
  const [formValues, setFormValues] = useState({...filter});
    
    if(!filter || filter.length === 0){
        console.log("no hay datos")
        return null;
    }

    const {_id, nombre, apellido, edad} = filter;

    const handleDelete = async (id)=>{
      console.log(id);

      const BASEURL = "http://localhost:4000/usuario/";

      // confirmacion antes de elimnar
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"});

      if (result.isConfirmed){
        //Solo despues de confirmar, realizamos la solicitud Delete
        const response = await fetch(`${BASEURL}/${id}`,{
          method:"DELETE"
        });
        if(response.ok){
          Swal.fire({  
            title: "Deleted!",  
            text: "Your file has been deleted.",  
            icon: "success"  
          }); 
        } 
        if(onDelete){
          onDelete(id);
        }
      } else {
        Swal.fire({  
          title: "Cancelado",  
          text: "Cancelado exitosamente",  
          icon: "success"  
        });  
      }   
    };


    const handleInputChange = (e) => {
      const {name, value} = e.target;
      setFormValues({
        ...formValues,
        [name]: value,
      });
    };

    const handleUpdate = async (id) =>{
      console.log( formValues);       // muestra los valores del formulario
      const BASEURL = "http://localhost:4000/usuario/";
      const formData = new FormData();

      //añadiendo los valores del formulario al formData
      for (const key in formValues){
        if(formValues[key]){ // verifica que el valor no sea undefined o null
          formData.append(key, formValues[key]);
        }
      }

      const response = await fetch(`${BASEURL}/${id}`, {
        method: "PUT",
        body:formData

      });
      Swal.fire({
        title: "Do you want to Update the User?",
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Updating",
        denyButtonText: `Don't Updating`
      }).then(async (result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {
          const updateUser = await response.json();
          setEditMode(false);
          handleSubmitGetUsario();
          setFormValues(updateUser);
          Swal.fire("Update!", "", "success");
        } else if (result.isDenied) {
          Swal.fire("Changes are not Update", "", "info");
        }
      });
    };
    

    return (  
              console.log('weather', filter),
              console.log('apdtuakizado', formValues),
            //   <>
            //   {
            //       <div key={_id} className='card-section' id={_id}>
            //         {  
            //           filter.image && filter.image.secure_url ? (
            //             <img src={filter.image.secure_url} alt={filter.nombre} />
            //           ): (

            //               <img src='avatar.png' alt={`${nombre} ${apellido}`} />  

            //           )
            //         }
            //         {
            //           editMode ? (
            //             <form  onSubmit={(e) => { e.preventDefault(); handleUpdate(filter._id)}} className="container-form">
            //                     <h1>Actualizar</h1>
            //                     <div className='form'>
            //                         <div className="input-container">
            //                           <FcBusinessman  className='input-icon' />
            //                           <input 
            //                           onChange={handleInputChange}
            //                           value={formValues.nombre}
            //                           type="text"  className='icon-input' placeholder='Nombre' name='nombre'/>
            //                         </div>
            //                         <div className="input-container">
            //                           <FcBusinessman className='input-icon'/>
            //                           <input
            //                           onChange={handleInputChange}
            //                           value={formValues.apellido}
            //                           type="text" className='icon-input' placeholder='Apellido' name='apellido'
                        
            //                         />
            //                         </div>
            //                         <div className="input-container">
            //                           <FcGoodDecision className='input-icon' />
            //                           <input 
            //                           onChange={handleInputChange} 
            //                           value={formValues.edad}
            //                           type="number" className='icon-input'  placeholder='Edad' name='edad'/>
            //                         </div>
            //                         <div className="input-container">
            //                           <FcCamera className='input-icon' />
            //                           <input 
            //                           onChange={(e) => setFormValues({...formValues, image: e.target.files[0]})}
            //                           type="file" className='icon-input'  placeholder='imagen' name='image'/>
            //                         </div>
            //                             <button className='btn-play' type='submit'>Actualizar</button>
            //                             <button className='btn-play btn-cancel' onClick={() => setEditMode(false)}>Cancelar</button>
            //                     </div>
            //                   </form>
            //           ):
            //           <>
            //               <h5 className='name'>Nombre: {nombre}</h5>
            //               <p className='email'>Apellido: {apellido}</p> 
            //               <p className='description'>Edad: {edad}</p>
            //               <div className='btn-section'>
            //                 <button className='btn' onClick={() => setEditMode(true)}>Editar</button>
            //                 <button className='btn btn-delete' onClick={() => handleDelete(_id)}>Eliminar</button>
            //               </div>
            //           </>
            //         }
            //       </div>
            //   }   
            // </>

          <>
              {
                editMode ? (
                  <form  onSubmit={(e) => { e.preventDefault(); handleUpdate(filter._id)}} className="container-form-edit">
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
                            <button className='btn btn-delete' onClick={() => handleDelete(_id)}>Eliminar</button>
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