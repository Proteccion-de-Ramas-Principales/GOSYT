
import Swal from "sweetalert2"



// export const showSuccessToast = (title: string) => {
//     Swal.fire({
//         icon: "success",
//         title,
//         toast: true,
//         position: "top-end",
//         timer: 3000,
//         showConfirmButton: false
//     });
// };

export const showErrorAlert = (title: string, message: string) => {
    Swal.fire({
        icon: "error",
        title,
        text: message,
        confirmButtonText: "Aceptar"
    });
};


export const showSuccessToast = (title: string) => {
    return Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        }
    }).fire({
        icon: "success",
        title: title
    });
} 

export const showErrorToast = (title: string, message: string) => {
    return Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        }
    }).fire({
        icon: "error",
        title: title,
        text:message
    });
} 

