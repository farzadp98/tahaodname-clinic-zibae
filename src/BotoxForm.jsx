import React, { useState } from "react";
import PersianCalendar from "./PersianCalendar";
import axios from "axios";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { toJalaali } from 'jalaali-js';

export default function BotoxForm() {
  // Function to get today's date in Persian format
  const getTodayPersianDate = () => {
    const today = new Date();
    const persian = toJalaali(today.getFullYear(), today.getMonth() + 1, today.getDate());
    return `${persian.jy.toString().padStart(4, '0')}/${persian.jm.toString().padStart(2, '0')}/${persian.jd.toString().padStart(2, '0')}`;
  };

  const initialState = {
    fullName: "",
    nationalCode: "",
    birthDate: "",
    phone: "",
    fatherName: "",
    gender: "",
    codeMelli: "",
    homePhone: "",
    bloodType: "",
    howHeard: "",
    address: "",
    diseases: [],
    recentHistory: "",
    services: [],
    consent: false,
    recentMedications: [],
    pregnancyDetails: "",
    otherMedicalConditions: "",
    commitmentName: "",
    commitmentDate: getTodayPersianDate(), // Set today's date as default
    commitmentServices: [],
    howKnownCenter: "", // New field
    bloodGroup: "", // New field
  };

  const [formData, setFormData] = useState(initialState);
  const [fieldsDisabled, setFieldsDisabled] = useState(true); // New state to manage form field disable/enable
  const [patientFound, setPatientFound] = useState(false);   // New state to track if patient data is found
  const [patientID, setPatientID] = useState(null);         // New state to store PatientID from SearchPatient

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox" && name !== "consent") {
      setFormData((prev) => ({
        ...prev,
        [name]: checked
          ? [...prev[name], value]
          : prev[name].filter((item) => item !== value),
      }));
    } else if (type === "checkbox" && name === "consent") {
      setFormData((prev) => ({ ...prev, consent: checked }));
    } else {
      setFormData((prev) => {
        const newData = { ...prev, [name]: value };
        // Update commitmentName when fname or lname changes
        if (name === "fname" || name === "lname") {
          newData.commitmentName = `${newData.fname || ""} ${newData.lname || ""}`.trim();
        }
        return newData;
      });
    }
  };

  const generateTozihatString = () => {
    let tozihat = "";

    // 1. Commitment Letter
    const fullName = `${formData.fname || ""} ${formData.lname || ""}`.trim();
    const commitmentText = `اینجانب ${fullName || "نام وارد نشده"} در تاریخ ${formData.commitmentDate || "تاریخ وارد نشده"} جهت بهره مندی از خدمات:`;
    tozihat += commitmentText;

    // Append selected commitment services
    if (formData.commitmentServices && formData.commitmentServices.length > 0) {
      tozihat += ` ${formData.commitmentServices.join(", ")} `;
    } else {
      tozihat += " (خدمات انتخاب نشده) ";
    }
    tozihat += `به این مجموعه مراجعه نموده و ضمن توجیه از طرف پزشک معالج در مورد نحوه درمان و عوارض احتمالی آن در هوشیاری کامل و صحت و سلامت عقل و آزادی،
    رضایت کامل خود را در خصوص اعمال درمانی طبق صلاحدید ایشان اعلام داشته و قبل از شروع درمان،
    برائت و تبری کامل پزشک معالج و همکاران ایشان را با توجه به بند دوم ماده ۵۹ و ۶۰ قانون مجازات اسلامی، حق ادعای هر نوع دیه و خسارت را از خود سلب و ساقط می‌نماییم.`;

    // 2. Diseases
    if (formData.diseases && formData.diseases.length > 0) {
      tozihat += "\n\nسابقه بیماری‌ها: " + formData.diseases.join(", ");
    } else {
      tozihat += "\n\nسابقه بیماری‌ها: ندارد";
    }

    // 3. Recent History
    if (formData.recentHistory) {
      tozihat += "\n\nسابقه دارو یا اقدامات اخیر: " + formData.recentHistory;
    }

    // 4. Recent Medications
    if (formData.recentMedications && formData.recentMedications.length > 0) {
      tozihat += "\n\nسابقه مصرف داروها در دو ماه اخیر: " + formData.recentMedications.join(", ");
    } else {
      tozihat += "\n\nسابقه مصرف داروها در دو ماه اخیر: ندارد";
    }

    // 5. Pregnancy Details
    if (formData.pregnancyDetails) {
      tozihat += "\n\nجزئیات بارداری/شیردهی: " + formData.pregnancyDetails;
    }

    // 6. Other Medical Conditions
    if (formData.otherMedicalConditions) {
      tozihat += "\n\nسایر وضعیت‌های پزشکی خاص: " + formData.otherMedicalConditions;
    }

    // 7. Blood Type
    if (formData.bloodType) {
      tozihat += "\n\nگروه خونی: " + formData.bloodType;
    }

    // 8. How Heard About Center
    if (formData.howHeard) {
      tozihat += "\n\nنحوه آشنایی با مرکز: " + formData.howHeard;
    }

    return tozihat;
  };

  const callUpdateTozihat = async (patientID, tozihat) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://apinobatreact.barinclinic.ir";
    const UPDATE_API_ENDPOINT = "/Home/UpdateTozihat";
    const UPDATE_API_URL = `${API_BASE_URL}${UPDATE_API_ENDPOINT}`;

    const updateData = {
      OID: "6346",
      apikey: "oEtNPpCch80dzt0PSZ8jvXWyZlVAPw4c",
      PatientID: patientID,
      Tozihat: tozihat
    };

    console.log("ارسال اطلاعات به UpdateTozihat:", updateData);
    console.log("API URL برای UpdateTozihat:", UPDATE_API_URL);

    try {
      const response = await axios.post(UPDATE_API_URL, updateData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = response.data;
      console.log("پاسخ سرور UpdateTozihat:", result);
      
      if (result.SuccessMessage) {
        toast.success(result.SuccessMessage);
        return true;
      } else if (result.ErrorMessage) {
        toast.error(`خطا در به‌روزرسانی توضیحات: ${result.ErrorMessage}`);
        return false;
      } else {
        toast.success("توضیحات با موفقیت به‌روزرسانی شد!");
        return true;
      }
    } catch (error) {
      console.error("Error updating Tozihat:", error);
      toast.error("خطا در ارتباط با سرور برای به‌روزرسانی توضیحات.");
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate consent checkbox
    if (!formData.consent) {
      toast.error("لطفاً تیک تأیید شرایط و مقررات را بزنید.");
      return;
    }

    // Validate required fields for SabtPatient API
    if (!formData.fname || !formData.lname || !formData.birthDate || !formData.phone || 
        !formData.fatherName || !formData.gender || !formData.codeMelli || !formData.homePhone) {
      toast.error("لطفاً تمام فیلدهای اجباری را پر کنید.");
      return;
    }
    
    // Use the separate first name and last name fields
    const fname = formData.fname || "";
    const lname = formData.lname || "";
    
    // Extract year from birth date
    const birthYear = formData.birthDate ? new Date(formData.birthDate).getFullYear() : "";
    
    const finalTozihat = generateTozihatString(); // Generate the full Tozihat string

         // Prepare data for SabtPatient API
     const apiData = {
       OID: "6346",
       apikey: "oEtNPpCch80dzt0PSZ8jvXWyZlVAPw4c", // API key added
       Fname: fname,
       Lname: lname,
       FatherName: formData.fatherName,
       BirthDate: birthYear,
       Tel: formData.homePhone,
       MobileNo: formData.phone,
       Gender: formData.gender === "مرد" ? 2 : formData.gender === "زن" ? 1 : "",
       CodeMelli: formData.codeMelli,
       Address:formData.address,
       Tozihat: finalTozihat // Use the generated Tozihat string
     };
    
    // استفاده از متغیرهای محیطی
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://apinobatreact.barinclinic.ir";
    const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || "/Home/SabtPatient";
    const API_URL = `${API_BASE_URL}${API_ENDPOINT}`;
    
    console.log("ارسال اطلاعات به SabtPatient:", apiData);
    console.log("API URL:", API_URL);
    
         try {
      // Use axios for POST request
      const response = await axios.post(API_URL, apiData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = response.data;
      console.log("پاسخ سرور:", result);
      
        // Check for success/error messages from API
        if (result.SuccessMessage) {
          toast.success(result.SuccessMessage);
          // Only reset the form on successful submission
          setFormData({
            fname: "",
            lname: "",
            birthDate: "",
            phone: "",
            fatherName: "",
            gender: "",
            codeMelli: "",
            homePhone: "",
            bloodType: "",
            howHeard: "",
            address: "",
            diseases: [],
            recentHistory: "",
            services: [],
            consent: false,
            recentMedications: [],
            pregnancyDetails: "",
            otherMedicalConditions: "",
            commitmentName: "",
            commitmentDate: getTodayPersianDate(), // Reset to today's date
            commitmentServices: [],
          });
          setFieldsDisabled(true); // Disable fields after successful submission
          setPatientFound(false); // Reset patient found status
        } else if (result.ErrorMessage) {
          // Check if the error is about duplicate national code
          if (result.ErrorMessage.includes("کد ملی وارد شده تکراری است") && patientID) {
            toast.info("کد ملی تکراری است. در حال به‌روزرسانی توضیحات...");
            const finalTozihat = generateTozihatString();
            const updateSuccess = await callUpdateTozihat(patientID, finalTozihat);
            if (updateSuccess) {
              toast.success("توضیحات با موفقیت به‌روزرسانی شد!");
              // Reset form only after successful update
              setFormData({
                fname: "",
                lname: "",
                birthDate: "",
                phone: "",
                fatherName: "",
                gender: "",
                codeMelli: "",
                homePhone: "",
                bloodType: "",
                howHeard: "",
                address: "",
                diseases: [],
                recentHistory: "",
                services: [],
                consent: false,
                recentMedications: [],
                pregnancyDetails: "",
                otherMedicalConditions: "",
                commitmentName: "",
                commitmentDate: getTodayPersianDate(), // Reset to today's date
                commitmentServices: [],
              });
              setFieldsDisabled(true);
              setPatientFound(false);
            }
          } else {
            toast.error(`خطا: ${result.ErrorMessage}`);
            // Don't reset form data on error - keep user's entered information
          }
        } else {
          toast.success("فرم با موفقیت ارسال شد!");
          // Reset form on successful submission
          setFormData({
            fname: "",
            lname: "",
            birthDate: "",
            phone: "",
            fatherName: "",
            gender: "",
            codeMelli: "",
            homePhone: "",
            bloodType: "",
            howHeard: "",
            address: "",
            diseases: [],
            recentHistory: "",
            services: [],
            consent: false,
            recentMedications: [],
            pregnancyDetails: "",
            otherMedicalConditions: "",
            commitmentName: "",
            commitmentDate: getTodayPersianDate(), // Reset to today's date
            commitmentServices: [],
          });
          setFieldsDisabled(true);
          setPatientFound(false);
        }


      }
     catch (error) {
      console.error("Error submitting form:", error);
      toast.error("خطا در ارتباط با سرور. لطفاً اتصال خود را بررسی کنید.");
    }
  };

  const handleSearchPatient = async () => {
    if (!formData.codeMelli) {
      toast.error("لطفاً کد ملی را برای جستجو وارد کنید.");
      return;
    }

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://apinobatreact.barinclinic.ir";
    const SEARCH_API_ENDPOINT = "/Home/SearchPatient";
    const SEARCH_API_URL = `${API_BASE_URL}${SEARCH_API_ENDPOINT}`;

    const searchData = {
      OID: "6346",
      apikey: "oEtNPpCch80dzt0PSZ8jvXWyZlVAPw4c",
      Mellicode: formData.codeMelli,
    };

    console.log("جستجوی بیمار با کد ملی:", searchData);
    console.log("API URL برای جستجو:", SEARCH_API_URL);

    try {
      const response = await axios.get(`${SEARCH_API_URL}?OID=6346&apikey=oEtNPpCch80dzt0PSZ8jvXWyZlVAPw4c&Mellicode=${formData.codeMelli}`);

      const result = response.data;
      console.log("پاسخ سرور SearchPatient:", result);

      if (Array.isArray(result) && result.length > 0) {
        const patientData = result[0];
        toast.success("اطلاعات بیمار یافت شد. فرم فعال شد.");
        setFormData((prev) => {
          const fname = patientData.Fname || "";
          const lname = patientData.Lname || "";
          return {
            ...prev,
            fname: fname,
            lname: lname,
            birthDate: patientData.Birthdate || "", // Assuming date format is compatible
            phone: patientData.Mobile || "",
            fatherName: patientData.FatherName || "",
            gender: patientData.Gender === 2 ? "مرد" : patientData.Gender === 1 ? "زن" : "",
            homePhone: patientData.Tel || "",
            address: patientData.Address || "",
            codeMelli: patientData.Melicode || "", // Ensure codeMelli is also populated from search
            commitmentName: `${fname} ${lname}`.trim(), // Update commitmentName with full name
            // Note: The API does not return bloodType, howHeard, diseases, etc.
            // These fields will remain as their initial state or require manual input.
          };
        });
        setPatientID(patientData.PatientID || null); // Store PatientID from search result
        setFieldsDisabled(false); // Enable fields
        setPatientFound(true);    // Mark patient as found
      } else {
        toast.info("بیمار یافت نشد. لطفاً اطلاعات را وارد کنید.");
        setFieldsDisabled(false); // Enable fields for new entry
        setPatientFound(false);   // Mark patient as not found
        // Clear all fields except codeMelli for new entry
        setFormData((prev) => ({
          ...prev,
          fname: "",
          lname: "",
          birthDate: "",
          phone: "",
          fatherName: "",
          gender: "",
          homePhone: "",
          bloodType: "",
          howHeard: "",
          address: "",
          diseases: [],
          recentHistory: "",
          services: [],
          consent: false,
          recentMedications: [],
          pregnancyDetails: "",
          otherMedicalConditions: "",
          commitmentName: "",
          commitmentDate: getTodayPersianDate(), // Reset to today's date
          commitmentServices: [],
        }));
      }
    } catch (error) {
      console.error("Error searching patient:", error);
      toast.error("خطا در جستجوی بیمار. لطفاً اتصال خود را بررسی کنید.");
      setFieldsDisabled(false); // In case of error, still enable fields for manual input
      setPatientFound(false); // Reset patient found status
    }
  };

  const diseasesList = [
    "بیماری های قلبی و عروقی (جراحی قلب و فشار خون )",
    "بیماری های تنفسی (اسم و ...)",
    "تیرویید",
    "بیماری های گوارشی",
    "بیماری های عفونی",
    "دیابت",
    "بیماری های خونی(هموفیل)",
    "بیماری های کلیوی (سنگ کلیه و...)",
    "کیست تخمدان",
    "بیماری های عصبی (افسردگی و تشنج)",
    "سابقه حساسیت به دارو یا موارد خاص",
    "بیماری های پوستی",
    "سابقه مصرف داروهای هرمونی",
    "سابقه بستری در بیمارستان",
  ];
  const medicationsList = [ // New medications list
    "ماینوکسیدیل",
    "خانواده گروه اسپرین (اسپرین ژلوفن )",
    "راکوتان",
    "ایزوترتینونین",
    "انتی بیوتیک",
    "کورتون یا استرویید",
    "امگا 3",
    "ویتامین A ,E, B,  و مولتی ویتامین",
  ];

  const commitmentServiceOptions = [ // New list for commitment letter services
    "ژل",
    "بوتاکس",
    "هایفو",
    "فیشیال",
    "اراف",
    "مراقبت پوستی",
  ];

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl mx-auto smooth-scroll-container"
    style={{
      direction: "rtl",
      width: "95%",
      maxWidth: "none",
      scrollBehavior: "smooth",
    }}
    >
      <h1 className="text-4xl font-extrabold text-blue-800 mb-8 text-center">
        فرم جامع اطلاعات پزشکی
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8 text-right max-w-8x">
        {/* بخش اطلاعات شخصی */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <div className="md:col-span-2 flex justify-start items-center"> {/* Modified: Added items-center for vertical alignment */}
            <div className="w-full flex flex-row items-end gap-4"> {/* Modified: Changed items-start to items-end to align button to bottom of input */}
              <div className="flex flex-col flex-grow"> {/* Modified: Added flex-grow to make input take available space */}
                <label htmlFor="codeMelli" className="block text-gray-700 text-lg font-bold mb-2">
                  کد ملی <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="codeMelli"
                  id="codeMelli"
                  placeholder="کد ملی"
                  value={formData.codeMelli}
                  onChange={handleChange}
                  className="w-1/2 p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg text-right"
                  required
                  disabled={patientFound}
                />
              </div>
              <button
                type="button"
                onClick={handleSearchPatient}
                className="w-fit px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition duration-300 text-base shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 hover:scale-105 hover-shake disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:scale-100"
                disabled={patientFound}
              >
                {patientFound ? "یافت شد" : "جستجو"}
              </button>
            </div>
          </div>
          
          {/* Separator line between national code and other fields */}
          <div className="md:col-span-2 border-t-2 border-gray-300 my-4"></div>
          
          {/* Remaining personal info fields in two columns */}
          <div className="flex flex-col">
            <label htmlFor="fname" className="block text-gray-700 text-lg font-bold mb-2">
              نام <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fname"
              id="fname"
              placeholder="نام"
              value={formData.fname}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="lname" className="block text-gray-700 text-lg font-bold mb-2">
              نام خانوادگی <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="lname"
              id="lname"
              placeholder="نام خانوادگی"
              value={formData.lname}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="phone" className="block text-gray-700 text-lg font-bold mb-2">
              تلفن همراه <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              placeholder="تلفن همراه (مثال: 09123456789)"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg placeholder:text-right text-right"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="homePhone" className="block text-gray-700 text-lg font-bold mb-2">
              تلفن ثابت <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="homePhone"
              id="homePhone"
              placeholder="تلفن ثابت (مثال: 02112345678)"
              value={formData.homePhone}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg placeholder:text-right text-right"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="fatherName" className="block text-gray-700 text-lg font-bold mb-2">
              نام پدر <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fatherName"
              id="fatherName"
              placeholder="نام پدر"
              value={formData.fatherName}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="gender" className="block text-gray-700 text-lg font-bold mb-2">
              جنسیت <span className="text-red-500">*</span>
            </label>
            <select
              name="gender"
              id="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              required
              disabled={fieldsDisabled}
            >
              <option value="">جنسیت را انتخاب کنید</option>
              <option value="مرد">مرد</option>
              <option value="زن">زن</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="birthDate" className="block text-gray-700 text-lg font-bold mb-2">
              تاریخ تولد <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="birthDate"
              id="birthDate"
              placeholder="سال تولد (مثال: 1370)"
              value={formData.birthDate}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value) && value.length <= 4) {
                  setFormData(prev => ({ ...prev, birthDate: value }));
                }
              }}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              required
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="address" className="block text-gray-700 text-lg font-bold mb-2">
              آدرس
            </label>
            <input
              type="text"
              name="address"
              id="address"
              placeholder="آدرس"
              value={formData.address}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              disabled={fieldsDisabled}
            />
          </div>
          
          <div className="flex flex-col">
            <label htmlFor="howHeard" className="block text-gray-700 text-lg font-bold mb-2">
              نحوه آشنایی با مرکز
            </label>
            <input
              type="text"
              name="howHeard"
              id="howHeard"
              placeholder="نحوه آشنایی با مرکز"
              value={formData.howHeard}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              disabled={fieldsDisabled}
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="bloodType" className="block text-gray-700 text-lg font-bold mb-2">
              گروه خونی
            </label>
            <input
              type="text"
              name="bloodType"
              id="bloodType"
              placeholder="گروه خونی"
              value={formData.bloodType}
              onChange={handleChange}
              className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg"
              disabled={fieldsDisabled}
            />
          </div>
          
        </div>

        {/* سابقه بیماری‌ها */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-4">         در صورت داشتن سابقه بیماری های ذکر شده  گزینه مربوط را انتخاب کنید   </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rtl:space-x-reverse">
            {diseasesList.map((disease) => (
              <label key={disease} className="flex items-center cursor-pointer text-lg">
                <input
                  type="checkbox"
                  name="diseases"
                  value={disease}
                  checked={formData.diseases.includes(disease)}
                  onChange={handleChange}
                  className="ml-2 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  disabled={fieldsDisabled}
                />
                <span className="text-gray-700">{disease}</span>
              </label>
            ))}
          </div>
        </div>
        
        {/* سابقه دارو یا اقدامات اخیر */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-4">سابقه دارو یا اقدامات اخیر (مثل جراحی، داروهای خاص، تزریق و...)</h2>
          <textarea
            name="recentHistory"
            placeholder="لطفاً جزئیات را ذکر کنید..."
            value={formData.recentHistory}
            onChange={handleChange}
            rows="4"
            className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-y"
            disabled={fieldsDisabled}
          />
        </div>

        {/* سابقه مصرف داروها در دو ماه اخیر */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-4">در صورت استفاده از دارو های زیر در دو ماه اخیر گزینه مربوط را انتخاب کنید</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rtl:space-x-reverse">
            {medicationsList.map((medication) => (
              <label key={medication} className="flex items-center cursor-pointer text-lg">
                <input
                  type="checkbox"
                  name="recentMedications"
                  value={medication}
                  checked={formData.recentMedications.includes(medication)}
                  onChange={handleChange}
                  className="ml-2 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  disabled={fieldsDisabled}
                />
                <span className="text-gray-700">{medication}</span>
              </label>
            ))}
          </div>
        </div>

        {/* توضیحات تکمیلی */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-4">توضیحات تکمیلی</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="pregnancyDetails" className="block text-gray-700 text-lg font-bold mb-2">
                1- بانوان محترم در صورت باردار بودن یا شیر دهی مدت زمان را اعلام کنید:
              </label>
              <textarea
                id="pregnancyDetails"
                name="pregnancyDetails"
                placeholder="مدت زمان را ذکر کنید..."
                value={formData.pregnancyDetails}
                onChange={handleChange}
                rows="2"
                className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg text-right"
                disabled={fieldsDisabled}
              />
            </div>
            {/* نحوه آشنایی با مرکز */}
            {/* <div>
              <label htmlFor="howKnownCenter" className="block text-gray-700 text-lg font-bold mb-2">
                نحوه آشنایی با مرکز:
              </label>
              <input
                type="text"
                id="howKnownCenter"
                name="howKnownCenter"
                placeholder="نحوه آشنایی..."
                value={formData.howKnownCenter}
                onChange={handleChange}
                className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg text-right"
                disabled={fieldsDisabled}
              />
            </div> */}
            {/* گروه خونی */}
            {/* <div>
              <label htmlFor="bloodGroup" className="block text-gray-700 text-lg font-bold mb-2">
                گروه خونی:
              </label>
              <input
                type="text"
                id="bloodGroup"
                name="bloodGroup"
                placeholder="مثال: A+"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 hover:shadow-lg text-right"
                disabled={fieldsDisabled}
              />
            </div> */}
            <div>
              <label htmlFor="otherMedicalConditions" className="block text-gray-700 text-lg font-bold mb-2">
                2- لطفا هرگونه وضعیت خاص پزشکی که در بالا به آن اشاره نشده است را منظور نمایید:
              </label>
              <textarea
                id="otherMedicalConditions"
                name="otherMedicalConditions"
                placeholder="جزئیات را ذکر کنید..."
                value={formData.otherMedicalConditions}
                onChange={handleChange}
                rows="4"
                className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-y"
                disabled={fieldsDisabled}
              />
            </div>
            <p className="text-gray-700 text-lg">
              3- تمامی پاسخ های ذکر شده با آگاهی کامل بوده در صورت هرگونه مغایرت در اولین جلسه به پزشک اطلاع دهید.
            </p>
            <p className="text-gray-700 text-lg">
              4- در صورت بروز هرگونه درد، تب دار و نبض دار و حالت غیر طبیعی به مرکز درمانی اطلاع دهید.
            </p>
          </div>
        </div>

        {/* تعهد نامه */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-6 text-center">تعهد نامه</h2>
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="text-gray-700 text-lg">اینجانب</span>
              <input
                type="text"
                name="commitmentName"
                value={`${formData.fname || ""} ${formData.lname || ""}`.trim()}
                onChange={handleChange}
                className="w-48 p-2 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-center bg-gray-100"
                disabled={true}
                readOnly
              />
              <span className="text-gray-700 text-lg">در تاریخ</span>
              <PersianCalendar
                value={formData.commitmentDate}
                onChange={(value) => setFormData(prev => ({ ...prev, commitmentDate: value }))}
                placeholder="تاریخ"
                className="w-48 p-2 text-lg border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-center"
                disabled={fieldsDisabled}
              />
              <span className="text-gray-700 text-lg">جهت بهره مندی از خدمات:</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rtl:space-x-reverse">
              {commitmentServiceOptions.map((service) => (
                <label key={service} className="flex items-center cursor-pointer text-lg">
                  <input
                    type="checkbox"
                    name="commitmentServices"
                    value={service}
                    checked={formData.commitmentServices.includes(service)}
                    onChange={handleChange}
                    className="ml-2 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    disabled={fieldsDisabled}
                  />
                  <span className="text-gray-700">{service}</span>
                </label>
              ))}
            </div>
            
            <div className="text-gray-700 text-lg leading-relaxed text-justify">
              <p className="mb-4">
                به این مجموعه مراجعه نموده و ضمن توجیه از طرف پزشک معالج در مورد نحوه درمان و عوارض احتمالی آن در هوشیاری کامل و صحت و سلامت عقل و آزادی،
              </p>
              <p className="mb-4">
                رضایت کامل خود را در خصوص اعمال درمانی طبق صلاحدید ایشان اعلام داشته و قبل از شروع درمان،
              </p>
              <p>
                برائت و تبری کامل پزشک معالج و همکاران ایشان را با توجه به بند دوم ماده ۵۹ و ۶۰ قانون مجازات اسلامی، حق ادعای هر نوع دیه و خسارت را از خود سلب و ساقط می‌نماییم.
              </p>
            </div>
          </div>
        </div>

        {/* خدمات انتخابی */}
        {/* <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <h2 className="font-semibold text-2xl text-gray-800 mb-4">خدمات مورد نظر</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rtl:space-x-reverse">
            {servicesList.map((service) => (
              <label key={service} className="flex items-center cursor-pointer text-lg">
                <input
                  type="checkbox"
                  name="services"
                  value={service}
                  checked={formData.services.includes(service)}
                  onChange={handleChange}
                  className="ml-2 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-gray-700">{service}</span>
              </label>
            ))}
          </div>
        </div> */}

        {/* رضایت‌نامه */}
        <div className="border p-6 rounded-xl shadow-md transition duration-300 ease-in-out hover:shadow-xl hover:border-blue-400">
          <label className="flex items-center cursor-pointer text-lg">
            <input
              type="checkbox"
              name="consent"
              checked={formData.consent}
              onChange={handleChange}
              className="ml-2 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              required
              disabled={fieldsDisabled}
            />
            <span className="text-gray-700 font-medium">تمامی شرایط و مقررات را مطالعه کرده و با آگاهی کامل قبول می‌کنم. <span className="text-red-500">*</span></span>
          </label>
        </div>

        {/* دکمه ارسال */}
        <button
          type="submit"
          className="w-fit px-8 py-2 bg-blue-700 text-white font-bold rounded-lg hover:bg-blue-800 transition duration-300 text-base shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 hover:scale-105 hover-shake mx-auto block"
          disabled={fieldsDisabled && !patientFound}
        >
          ارسال و ثبت اطلاعات
        </button>
      </form>
      <ToastContainer />
    </div>
  );
}
