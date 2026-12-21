import React, { useEffect, useState } from "react";
import { Header, Navbar } from "../../components";
import { GridTable } from "../../libs/screen_grid";
import { useNavigate } from "react-router-dom";
import useCheckPermission from "../../libs/useCheckPermission";
import Filter from "../../components/Filter";
import User from "../../libs/admin";
import "jspdf-autotable";
import Permission from "../../libs/permission";
import Swal from "sweetalert2";
import EmptyState from "../../components/EmptyState";

const Screen = () => {
  useCheckPermission();
  const navigate = useNavigate();
  const { token } = User.getCookieData();
  const [log_data, setLogData] = useState([]);
  const [all_pages, setAllPages] = useState(null);
  const [filter_screen, setFilterScreen] = useState([]);
  const [searchTerm, setSearchTerm] = useState(null);
  const [exportData, setExportData] = useState([]);
  const [currentPagePdf, setCurrentPagePdf] = useState();
  const [page_permission, setPagePermission] = useState([]);
  const [total_page, setTotalPage] = useState([]);
  const [log_loaded, setLogLoaded] = useState(false);

  useEffect(() => {
    getLogData();
  }, [searchTerm]);

  useEffect(() => {
    setPermission();
  }, []);

  const getLogData = async () => {
    try {
      await loadLogData();
    } finally {
      setLogLoaded(true);
    }
  };

  const loadLogData = async () => {
    if (searchTerm === null) {
      const data = await User.getScreenlog(token, 1);
      setLogData(data.screenlog);
      setExportData(data.screenlog);
      if (data.pagination.length > 0) {
        setCurrentPagePdf(data.pagination[0].currentpage);
        setAllPages(data.pagination[0]?.totalpage);
        setTotalPage(data.pagination[0].totalpage);
      } else {
        setCurrentPagePdf(0);
      }
    } else {
      const data = await User.getScreenlog(token, 1, searchTerm);
      setLogData(data.screenlog);
      setExportData(data.screenlog);
      if (data.pagination.length > 0) {
        setCurrentPagePdf(data.pagination[0].currentpage);
        setAllPages(data.pagination[0]?.totalpage);
        setTotalPage(data.pagination[0].totalpage);
      } else {
        setCurrentPagePdf(0);
      }
    }
  };

  const setPermission = async () => {
    const { user } = User.getCookieData();
    const { permissions } = Permission.convertNewPermissionValuesToBoolean([
      user,
    ]);
    if (!permissions.scrLog.view) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด!",
        text: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อ Admin",
      });
      navigate("/dashboard");
      return;
    }
    setPagePermission(permissions?.scrLog);
  };

  // const handleExportAllPage = async () => {
  //   Swal.fire({
  //     title: "กำลังรวบรวมข้อมูล...",
  //     html: "กรุณารอสักครู่...",
  //     allowEscapeKey: false,
  //     allowOutsideClick: false,
  //     didOpen: () => {
  //       Swal.showLoading();
  //     },
  //   });

  //   try {
  //     const result = filter_screen.join(",");
  //     const obj = {
  //       tagids: result,
  //     };
  //     const export_data = [];
  //     for (let i = 1; i <= total_page; i++) {
  //       try {
  //         const data = await User.getScreenlog(token, i, searchTerm, obj);
  //         export_data.push(...data.screenlog); // Append to the array
  //       } catch (error) {
  //         console.error(`Error fetching screen log for page ${i}:`, error);
  //       }
  //     }
  //     const doc = new jsPDF();
  //     // Convert log_data to an array of objects for the table
  //     const logs = export_data.map((entry) => [
  //       entry.SceenStatusID.toString(),
  //       entry.ScreenName,
  //       entry.SceenDateTime,
  //       entry.ScreenStatus === 1 ? "UP" : "DOWN",
  //     ]);
  //     // Add table to the PDF
  //     doc.autoTable({
  //       head: [
  //         [
  //           "Sceen Status ID",
  //           "Screen Name",
  //           "Sceen Date Time",
  //           "Screen Status",
  //         ],
  //       ],
  //       body: logs,
  //       startY: 20,
  //       margin: { top: 30 },
  //       styles: { fontSize: 10 }, // Adjust font size if needed
  //     });
  //     // Save the PDF
  //     const date = new Date().getDate();
  //     const month = new Date().getMonth() + 1;
  //     const year = new Date().getFullYear();
  //     doc.save(`screenlog_${date}/${month}/${year}`);
  //   } finally {
  //     Swal.close();
  //   }

  //   Swal.fire({
  //     icon: "success",
  //     title: "Export Data!",
  //     text: "ดาวน์โหลดไฟล์เรียบร้อยแล้ว",
  //   });
  // };

  // const handleExportCurrent = () => {
  //   try {
  //     const doc = new jsPDF();

  //     // Convert log_data to an array of objects for the table
  //     const logs = exportData.map((entry) => [
  //       entry.SceenStatusID.toString(),
  //       entry.ScreenName,
  //       entry.SceenDateTime,
  //       entry.ScreenStatus === 1 ? "UP" : "DOWN",
  //     ]);

  //     // Add table to the PDF
  //     doc.autoTable({
  //       head: [
  //         [
  //           "Sceen Status ID",
  //           "Screen Name",
  //           "Sceen Date Time",
  //           "Screen Status",
  //         ],
  //       ],
  //       body: logs,
  //       startY: 20,
  //       margin: { top: 30 },
  //       styles: { fontSize: 10 }, // Adjust font size if needed
  //     });
  //     // Save the PDF
  //     const date = new Date().getDate();
  //     const month = new Date().getMonth() + 1;
  //     const year = new Date().getFullYear();
  //     doc.save(`screenlog_page_${currentPagePdf}_${date}/${month}/${year}`);
  //   } finally {
  //     Swal.close();
  //   }

  //   Swal.fire({
  //     icon: "success",
  //     title: "Export Data!",
  //     text: "ดาวน์โหลดไฟล์เรียบร้อยแล้ว",
  //   });
  // };

  const handleExportAllPage = async () => {
    Swal.fire({
      title: "กำลังรวบรวมข้อมูล...",
      html: "กรุณารอสักครู่...",
      allowEscapeKey: false,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const result = filter_screen.join(",");
      const obj = {
        tagids: result,
      };
      const export_data = [];
      for (let i = 1; i <= total_page; i++) {
        try {
          const data = await User.getScreenlog(token, i, searchTerm, obj);
          export_data.push(...data.screenlog); // Append to the array
        } catch (error) {
          console.error(`Error fetching screen log for page ${i}:`, error);
        }
      }

      const logs = export_data.map((entry) => [
        entry.SceenStatusID.toString(),
        entry.ScreenName,
        entry.SceenDateTime,
        entry.ScreenStatus === 1 ? "UP" : "DOWN",
      ]);

      const csvHeader = [
        "Sceen Status ID",
        "Screen Name",
        "Sceen Date Time",
        "Screen Status",
      ].join(",");

      const csvBody = logs.map((row) => row.join(",")).join("\n");

      // Add BOM for UTF-8 compatibility
      const csvContent = `\uFEFF${csvHeader}\n${csvBody}`;
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;

      const date = new Date().getDate();
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      link.download = `screenlog_${date}-${month}-${year}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      Swal.close();
    }

    Swal.fire({
      icon: "success",
      title: "Export Data!",
      text: "ดาวน์โหลดไฟล์เรียบร้อยแล้ว",
    });
  };

  const handleExportCurrent = () => {
    try {
      const logs = exportData.map((entry) => [
        entry.SceenStatusID.toString(),
        entry.ScreenName,
        entry.SceenDateTime,
        entry.ScreenStatus === 1 ? "UP" : "DOWN",
      ]);
      const csvHeader = [
        "Sceen Status ID",
        "Screen Name",
        "Sceen Date Time",
        "Screen Status",
      ].join(",");

      const csvBody = logs.map((row) => row.join(",")).join("\n");

      // Add BOM for UTF-8 compatibility
      const csvContent = `\uFEFF${csvHeader}\n${csvBody}`;
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;

      const date = new Date().getDate();
      const month = new Date().getMonth() + 1;
      const year = new Date().getFullYear();
      link.download = `screenlog_page_${currentPagePdf}_${date}-${month}-${year}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      Swal.close();
    }

    Swal.fire({
      icon: "success",
      title: "Export Data!",
      text: "ดาวน์โหลดไฟล์เรียบร้อยแล้ว",
    });
  };
  return (
    <>
      <Navbar setSearchTerm={setSearchTerm} searchTerm={searchTerm} />

      <div className="m-1 sm:m-3 md:m-5 p-3 md:p-5 bg-white rounded-3xl">
        <Header lv1={"Log Management"} lv2={"screen"} />

        <div className="flex flex-wrap items-center justify-between gap-3 mt-6 md:mt-10">
          <div className="min-w-0">
            <div className="font-poppins font-semibold text-xl sm:text-2xl">
              Screen
            </div>
            <div className="font-poppins text-sm text-muted">
              Only available up to last 15 days
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportCurrent}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[180px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              Export Current Page
            </button>
            <button
              onClick={handleExportAllPage}
              className="bg-primary hover:bg-primary-dark text-white text-sm font-poppins px-5 sm:w-[180px] h-11 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              Export All Page
            </button>
          </div>
        </div>
        <Filter
          setFilterScreen={setFilterScreen}
          filter_screen={filter_screen}
          page_name={"scrLog"}
          getLogData={getLogData}
          setLogData={setLogData}
          setAllPages={setAllPages}
          setExportData={setExportData}
          setTotalPage={setTotalPage}
        />
        <div className="mt-2">
          {log_data.length > 0 ? (
            <GridTable
              log_data={log_data}
              all_pages={all_pages}
              searchTerm={searchTerm}
              setExportData={setExportData}
              setCurrentPagePdf={setCurrentPagePdf}
              filter_screen={filter_screen}
            />
          ) : (
            <EmptyState
              loading={!log_loaded}
              title="No logs found"
              className="min-h-[360px]"
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Screen;
