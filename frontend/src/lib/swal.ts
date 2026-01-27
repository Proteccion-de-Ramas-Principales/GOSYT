
import Swal from "sweetalert2"


export const showConfirmDialog = (title: string, confirmText: string) => {
    return Swal.fire({
        title,
        text: "No podrás revertir esto!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: confirmText,
    });
}

export const showErrorDialog = (title: string, text: string) => {
    Swal.fire({
        icon: "error",
        title,
        text
    })
}