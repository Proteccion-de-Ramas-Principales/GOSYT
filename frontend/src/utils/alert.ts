import { title } from "process";
import Swal from "sweetalert2"



export const showSuccessToast = (title: string) => {
    Swal.fire({
        icon: "success",
        title,
        toast: true,
        position: "top-end",
        timer: 1900,
        showConfirmButton: false
    });
};

export const showErrorAlert = (title: string, message: string) => {
    Swal.fire({
        icon: "error",
        title,
        text: message,
        confirmButtonText: "Aceptar"
    });
};

