import UpdateData from "@/pages/dashboard/UpdateDataPage"

export default function ProfilePage() {


  return (
    <div className=" bg-main lg:p-12 max-w-7xl mx-auto md:p-5 sm:p-8 max-[640px]:flex max-[640px]:flex-col w-full">
      {/* // Title */}
      <h1 className="text-xl text-brand-text-muted font-extrabold max-[640px]:text-center text-center mt-2">
        Perfil
      </h1>
      <hr className="my-8 border-brand-text" />
      <UpdateData />
    </div>
  )
}

