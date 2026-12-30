import Navbar from "../components/Navbar";
import {
  TrendingUp,
  Archive,
  MessageSquare
} from "lucide-react";
import React, { useState } from "react";
export default (props) => {
    const initialPhone = props.initialPhone || "";
    const [phone, setPhone] = useState(initialPhone);
    const handleStartSelling = () => {
        if (!/^[6-9]\d{9}$/.test(phone)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (typeof props.onRegisterClick === "function") {
            props.onRegisterClick(phone);
        } else {
            alert("Registration navigation is not connected yet. Please connect onRegisterClick in App.jsx.");
        }
    };

    return (
        <div className="flex flex-col bg-white">
            <div className="self-stretch bg-white overflow-hidden">
                <Navbar
                    onSignInClick={() => {
                        alert("Sign in clicked");
                    }}
                />
                <div className="self-stretch">
                        <div className="flex flex-col lg:flex-row items-center w-full max-w-7xl mx-auto bg-white py-10 px-4 sm:px-6 lg:px-10 gap-8 lg:gap-12">
                        <img
                            src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/bo5kcwmo_expires_30_days.png"} 
                            className="w-full lg:w-1/2 h-auto lg:h-[430px] object-cover rounded-lg"
                        />
                        <div className="flex flex-col flex-1 w-full min-w-0 gap-6">
                            <div className="flex flex-col self-stretch gap-[11px]">
                                <div className="flex flex-col self-stretch">
                                    <span className="text-[#1B1B20] text-3xl sm:text-4xl lg:text-[44px] font-bold" >
                                        Grow Your Wholesale Business With Us
                                    </span>
                                </div>
                                <div className="flex flex-col self-stretch">
                                    <span className="text-[#454651] text-lg" >
                                        Connect with buyers, showcase your products and expand your business through one powerful marketplace.
                                    </span>
                                </div>
                            </div>
                            <div className="self-stretch">
                                <div className="flex flex-col items-start self-stretch mb-[9px]">
                                    <span className="text-[#1B1B20] text-[15px] font-bold" >
                                        Free Seller Registration / Sign In
                                    </span>
                                </div>
                                <div className="flex items-center self-stretch bg-white p-[1px] mb-2.5 rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <div className="flex shrink-0 items-center bg-[#F5F7FA] py-[13px] px-4 gap-3.5">
                                        <span className="text-[#1B1B20] text-[15px]" >
                                            IN +91
                                        </span>
                                        <img
                                            src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/vhn48a88_expires_30_days.png"} 
                                            className="w-[22px] h-[22px] object-fill"
                                        />
                                    </div>
                                    <div className="flex flex-1 min-w-0 items-center py-[15px] px-4">
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    aria-label="10 digit mobile number"
                                    placeholder="Enter 10 digit mobile number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                    maxLength={10}
                                    className="min-w-0 w-full outline-none bg-transparent text-[15px] text-[#1B1B20] placeholder:text-[#454651]"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleStartSelling}
                                className="shrink-0 flex flex-col items-center bg-[#006B5E] py-3.5 px-7 rounded-r-xl hover:bg-[#005548] transition-colors"
                            >
                                <span className="text-white text-[15px] font-bold whitespace-nowrap">
                                    Start Selling →
                                </span>
                            </button>
                        </div>
                        <div className="flex flex-col items-start self-stretch pb-[1px]">
                                    <span className="text-[#454651] text-[13px]" >
                                        Register in minutes with your mobile number and business details.
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-start justify-between self-stretch pt-[17px] gap-6">
                                <div className="flex flex-1 min-w-[150px] flex-col items-center text-center gap-[7px]">
                                    <TrendingUp size={30} color="#2455D6" />
                                    <div className="flex flex-col self-stretch mx-1 gap-[3px]">
                                        <div className="flex flex-col items-center self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold" >
                                                Grow Your Business
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                Reach more potential buyers.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 min-w-[150px] flex-col items-center text-center gap-[7px]">
                                    <Archive size={30} color="#2455D6" />

                                    <div className="flex flex-col self-stretch mx-5 gap-[3px]">
                                        <div className="flex flex-col items-center self-stretch">
                                        <span className="text-[#1B1B20] text-base font-bold text-center w-[100px]" >
                                            Easy Product Management

                                         </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px] text-center w-[140px]" >
                                                Manage your wholesale catalogue.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 min-w-[150px] flex-col items-center text-center gap-[7px]">
                                    <MessageSquare size={30} color="#2455D6" />
                                    <div className="flex flex-col self-stretch mx-[11px] gap-[3px]">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold" >
                                                Connect With Buyers
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-center self-stretch">
                                            <span className="text-[#454651] text-[13px] text-center w-[109px]" >
                                                Receive and manage enquiries.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center self-stretch bg-[#F5F7FA] py-16 gap-12">
                        <div className="flex flex-col items-center w-[672px] gap-2">
                            <span className="text-[#006B5E] text-xs" >
                                ILLUSTRATIVE PLATFORM ACTIVITY
                            </span>
                            <span className="text-[#1B1B20] text-[32px] font-bold" >
                                Business Happening on Our Platform
                            </span>
                            <div className="flex flex-col items-center self-stretch">
                                <span className="text-[#454651] text-[15px] text-center w-[636px]" >
                                    Sample wholesale trade flows showing how manufacturers, distributors, and retailers connect across India.
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center self-stretch mx-6 gap-[35px]">
                            <div className="flex flex-1 flex-col gap-6">
                                <div className="flex items-start self-stretch bg-white p-[21px] gap-4 rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/0imgjdss_expires_30_days.png"} 
                                        className="w-20 h-20 rounded-lg object-fill"
                                    />
                                    <div className="flex flex-1 flex-col gap-[3px]">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1E2B7B] text-xs" >
                                                Sample Order · North India
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold" >
                                                1,000 Tonnes of Steel
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px] w-[243px]" >
                                                Wholesale products reaching infrastructure buyers from Mandi, Punjab to regional highway projects.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start self-stretch bg-white p-[21px] gap-4 rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/v4x18pfh_expires_30_days.png"} 
                                        className="w-20 h-20 rounded-lg object-fill"
                                    />
                                    <div className="flex flex-1 flex-col gap-[3px]">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1E2B7B] text-xs" >
                                                Sample Order · West India
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold w-[232px]" >
                                                4,500 Commercial LED &amp; Solar Units
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px] w-[203px]" >
                                                Businesses expanding into new markets across Rajasthan, Gujarat, and Maharashtra.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col items-center bg-white py-[17px] rounded-2xl border border-solid border-slate-300" 
                                style={{
                                    boxShadow: "0px 1px 2px #0000000D"
                                }}>
                                <img
                                    src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/52p32wic_expires_30_days.png"} 
                                    className="w-[350px] h-[350px] rounded-lg object-fill"
                                />
                                <div className="flex flex-col items-center self-stretch pt-[13px] mx-[17px]">
                                    <span className="text-[#454651] text-[13px]" >
                                        Sample network connecting 28+ states &amp; industrial hubs
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col gap-6">
                                <div className="flex items-start self-stretch bg-white p-[21px] gap-[15px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/9o2tosf2_expires_30_days.png"} 
                                        className="w-20 h-20 rounded-lg object-fill"
                                    />
                                    <div className="flex flex-1 flex-col gap-[3px]">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1E2B7B] text-xs" >
                                                Sample Order · Healthcare
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold" >
                                                12,000 Diagnostic Instruments
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px] w-[197px]" >
                                                Direct orders connecting Ambala manufacturers with hospitals and distributors in Mumbai.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start self-stretch bg-white py-[21px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/ahquf7ow_expires_30_days.png"} 
                                        className="w-20 h-20 ml-[21px] mr-[15px] rounded-lg object-fill"
                                    />
                                    <div className="flex flex-col w-[220px] gap-[3px]">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1E2B7B] text-xs" >
                                                Sample Order · Manufacturing
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-base font-bold" >
                                                350+ CNC &amp; Packaging Units
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px] w-[220px]" >
                                                Verified B2B bulk enquiries fulfilled across Bengaluru, Chennai, and Puneindustrial corridors.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col self-stretch bg-white py-14 px-6 gap-10">
                        <div className="flex flex-col items-center self-stretch gap-2">
                            <span className="text-[#1B1B20] text-2xl font-bold" >
                                Trusted Businesses and Brands
                            </span>
                            <span className="text-[#454651] text-[15px]" >
                                Sample enterprise and wholesale partners showcasing catalogues on our marketplace
                            </span>
                        </div>
                        <div className="flex items-center self-stretch gap-4">
                            <img
                                src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/830whctp_expires_30_days.png"} 
                                className="w-10 h-10 rounded-[9999px] object-fill"
                            />
                            <div className="flex flex-1 items-center gap-4">
                                <button className="flex flex-1 flex-col items-center bg-white text-left py-[26px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}
                                    onClick={()=>alert("Pressed!")}>
                                    <span className="text-[#1E2B7B] text-xl font-bold" >
                                        ApexSteels
                                    </span>
                                </button>
                                <div className="flex flex-1 flex-col items-start bg-white py-[26px] px-[41px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <span className="text-[#006B5E] text-xl font-bold" >
                                        MedCore Labs
                                    </span>
                                </div>
                                <button className="flex flex-1 flex-col items-center bg-white text-left py-[26px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}
                                    onClick={()=>alert("Pressed!")}>
                                    <span className="text-[#1B1B20] text-xl font-bold" >
                                        KisanEquip
                                    </span>
                                </button>
                                <div className="flex flex-1 flex-col items-start bg-white py-[26px] px-[47px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <span className="text-[#1E2B7B] text-xl font-bold" >
                                        VoltGrid India
                                    </span>
                                </div>
                                <button className="flex flex-1 flex-col items-center bg-white text-left py-[26px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}
                                    onClick={()=>alert("Pressed!")}>
                                    <span className="text-[#454651] text-xl font-bold" >
                                        PackPro Co.
                                    </span>
                                </button>
                            </div>
                            <img
                                src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/83n6bvb6_expires_30_days.png"} 
                                className="w-10 h-10 rounded-[9999px] object-fill"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col items-center self-stretch bg-[#F5F7FA] py-16 gap-12">
                        <div className="flex flex-col items-center px-[53px] gap-2">
                            <span className="text-[#1B1B20] text-[32px] font-bold" >
                                What Can You Sell?
                            </span>
                            <span className="text-[#454651] text-[15px]" >
                                List wholesale products across high-demand industrial and commercial categories.
                            </span>
                        </div>
                        <div className="flex flex-col self-stretch mx-6 gap-6">
                            <div className="flex items-center self-stretch">
                                <div className="flex flex-1 flex-col items-center bg-white pt-[1px] mr-6 rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/ktzcxipp_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mb-[19px] mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Electronics and Electricals
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                LED panels, switchgear, cables, and industrial power units.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col items-center bg-white py-[1px] mr-[25px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/jlrne5lo_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Industrial Machinery
                                            </span>
                                        </div>
                                        <div className="flex flex-col self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                CNC machines, hydraulic presses, motors, and workshop tools.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col items-center bg-white py-[1px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/wvc1xc9m_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Construction Materials
                                            </span>
                                        </div>
                                        <div className="flex flex-col self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                Steel TMT bars, cement, pipes, tiles, and structural hardware.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center self-stretch">
                                <div className="flex flex-1 flex-col items-center bg-white pt-[1px] mr-6 rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/ldlo0j72_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mb-[19px] mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Medical Equipment
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                Diagnostic monitors, lab instruments, and hospital supplies.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col items-center bg-white pt-[1px] mr-[25px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/25c26c0o_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mb-[19px] mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Packaging Materials
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                Corrugated cartons, stretch film, kraft rolls, and bulk tapes.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col items-center bg-white py-[1px] rounded-xl border border-solid border-slate-300" 
                                    style={{
                                        boxShadow: "0px 1px 2px #0000000D"
                                    }}>
                                    <img
                                        src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/h3hkbj2x_expires_30_days.png"} 
                                        className="w-[392px] h-48 rounded-xl object-fill"
                                    />
                                    <div className="flex flex-col self-stretch p-5 mx-[1px] gap-1">
                                        <div className="flex flex-col items-start self-stretch">
                                            <span className="text-[#1B1B20] text-xl font-bold" >
                                                Furniture and Home Supplies
                                            </span>
                                        </div>
                                        <div className="flex flex-col self-stretch">
                                            <span className="text-[#454651] text-[13px]" >
                                                Commercial desks, ergonomic seating, storage, and fixtures.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center self-stretch bg-white py-16 gap-12">
                        <div className="flex flex-col items-center px-10 gap-2">
                            <span className="text-[#1B1B20] text-[32px] font-bold" >
                                Why Sell With Us?
                            </span>
                            <span className="text-[#454651] text-[15px]" >
                                Built for Indian wholesalers, manufacturers, and B2B suppliers to scale with confidence.
                            </span>
                        </div>
                        <div className="flex items-center self-stretch mx-6 gap-6">
                            <div className="flex flex-1 flex-col items-start bg-[#F5F7FA] pt-[25px] pr-[25px] rounded-xl border border-solid border-slate-300">
                                <img
                                    src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/e578napl_expires_30_days.png"} 
                                    className="w-11 h-11 mb-3 ml-[25px] rounded-lg object-fill"
                                />
                                <div className="flex flex-col items-start self-stretch mb-3 ml-[25px]">
                                    <span className="text-[#1B1B20] text-xl font-bold" >
                                        Expand Your Business
                                    </span>
                                </div>
                                <span className="text-[#454651] text-[15px] mb-[53px] ml-[25px]" >
                                    Reach wholesale buyers beyond your local city and enter new regional markets.
                                </span>
                            </div>
                            <div className="flex flex-1 flex-col items-start bg-[#F5F7FA] py-[25px] gap-3 rounded-xl border border-solid border-slate-300">
                                <img
                                    src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/a7wacxg6_expires_30_days.png"} 
                                    className="w-11 h-11 ml-[25px] rounded-lg object-fill"
                                />
                                <span className="text-[#1B1B20] text-xl font-bold ml-[25px]" >
                                    Connect With More Buyers
                                </span>
                                <span className="text-[#454651] text-[15px] ml-[25px]" >
                                    Get discovered by verified retailers, procurement teams, and bulk purchasers.
                                </span>
                            </div>
                            <div className="flex flex-1 flex-col items-start bg-[#F5F7FA] py-[25px] gap-3 rounded-xl border border-solid border-slate-300">
                                <img
                                    src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/lzawrhd5_expires_30_days.png"} 
                                    className="w-11 h-11 ml-[25px] rounded-lg object-fill"
                                />
                                <span className="text-[#1B1B20] text-xl font-bold ml-[25px]" >
                                    Easy Product Management
                                </span>
                                <span className="text-[#454651] text-[15px] ml-[25px]" >
                                    Organize SKUs, minimum order quantities, stock levels, and pricing in minutes.
                                </span>
                            </div>
                            <div className="flex flex-1 flex-col items-start bg-[#F5F7FA] py-[25px] gap-3 rounded-xl border border-solid border-slate-300">
                                <img
                                    src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/4lo8q0xb_expires_30_days.png"} 
                                    className="w-11 h-11 ml-[25px] rounded-lg object-fill"
                                />
                                <span className="text-[#1B1B20] text-xl font-bold ml-[25px]" >
                                    Manage Enquiries Efficiently
                                </span>
                                <span className="text-[#454651] text-[15px] ml-[25px]" >
                                    Track buyer leads, respond faster,and convert enquiries into repeat wholesale orders.
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center self-stretch bg-[#1E2B7B] py-14 px-48 gap-6">
                        <span className="text-white text-[32px] font-bold" >
                            Ready to Grow Your Wholesale Business?
                        </span>
                        <span className="text-[#DFE0FF] text-lg" >
                            Complete your business profile and list your first wholesale products in just a few minutes.
                        </span>
                        <button className="flex flex-col items-center bg-[#006B5E] text-left py-4 px-8 rounded-lg border-0" 
                            style={{
                                boxShadow: "0px 1px 2px #0000000D"
                            }}
                            onClick={handleStartSelling} >
                            <span className="text-white text-[15px] font-bold" >
                                Start Selling Today →
                            </span>
                        </button>
                    </div>
                </div>
                <div className="flex justify-between items-center self-stretch bg-white py-10 px-6">
                    <div className="flex shrink-0 items-center gap-2.5">
                        <img
                            src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/d756n55b_expires_30_days.png"} 
                            className="w-8 h-8 rounded-lg object-fill"
                        />
                        <div className="flex shrink-0 items-center gap-[9px]">
                            <span className="text-[#1E2B7B] text-base font-bold" >
                                Wholesaler
                            </span>
                            <span className="text-[#454651] text-[13px]" >
                                B2B Wholesale Marketplace
                            </span>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center">
                        <span className="text-[#454651] text-[13px] mr-6" >
                            About Us
                        </span>
                        <span className="text-[#454651] text-[13px] mr-[25px]" >
                            Contact
                        </span>
                        <span className="text-[#454651] text-[13px] mr-[25px]" >
                            Help
                        </span>
                        <span className="text-[#454651] text-[13px] mr-6" >
                            Privacy Policy
                        </span>
                        <span className="text-[#454651] text-[13px]" >
                            Terms
                        </span>
                    </div>
                    <span className="text-[#454651] text-[13px]" >
                        © 2026 WholesalerSeller Portal
                    </span>
                </div>
            </div>
        </div>
    )
}
