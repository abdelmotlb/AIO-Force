use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;

use super::constants;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct TextifyClipboardImage {
    width: u32,
    height: u32,
    rgba_base64: String,
}

#[cfg(target_os = "windows")]
fn read_textify_clipboard_image_inner() -> Result<TextifyClipboardImage, String> {
    use std::{ffi::c_void, mem::size_of, ptr::null_mut};

    type Hdc = *mut c_void;
    type Hbitmap = *mut c_void;
    type Hgdiobj = *mut c_void;
    type Hwnd = *mut c_void;
    type Handle = *mut c_void;

    #[repr(C)]
    struct Bitmap {
        kind: i32,
        width: i32,
        height: i32,
        width_bytes: i32,
        planes: u16,
        bits_pixel: u16,
        bits: *mut c_void,
    }

    #[repr(C)]
    struct BitmapInfoHeader {
        size: u32,
        width: i32,
        height: i32,
        planes: u16,
        bit_count: u16,
        compression: u32,
        size_image: u32,
        x_pels_per_meter: i32,
        y_pels_per_meter: i32,
        colors_used: u32,
        colors_important: u32,
    }

    #[repr(C)]
    struct RgbQuad {
        blue: u8,
        green: u8,
        red: u8,
        reserved: u8,
    }

    #[repr(C)]
    struct BitmapInfo {
        header: BitmapInfoHeader,
        colors: [RgbQuad; constants::TEXTIFY_BITMAP_COLOR_TABLE_SIZE],
    }

    #[link(name = "user32")]
    unsafe extern "system" {
        fn OpenClipboard(hwnd: Hwnd) -> i32;
        fn CloseClipboard() -> i32;
        fn GetClipboardData(format: u32) -> Handle;
        fn GetDC(hwnd: Hwnd) -> Hdc;
        fn ReleaseDC(hwnd: Hwnd, hdc: Hdc) -> i32;
    }

    #[link(name = "gdi32")]
    unsafe extern "system" {
        fn GetObjectW(object: Hgdiobj, size: i32, output: *mut c_void) -> i32;
        fn GetDIBits(
            hdc: Hdc,
            bitmap: Hbitmap,
            start: u32,
            lines: u32,
            bits: *mut c_void,
            info: *mut BitmapInfo,
            usage: u32,
        ) -> i32;
    }

    if unsafe { OpenClipboard(null_mut()) } == constants::TEXTIFY_ZERO_I32 {
        return Err(constants::TEXTIFY_CLIPBOARD_OPEN_ERROR.into());
    }

    let result = (|| {
        let clipboard_bitmap =
            unsafe { GetClipboardData(constants::TEXTIFY_CLIPBOARD_BITMAP_FORMAT) } as Hbitmap;
        if clipboard_bitmap.is_null() {
            return Err(constants::TEXTIFY_CLIPBOARD_IMAGE_UNAVAILABLE_ERROR.into());
        }

        let mut bitmap = Bitmap {
            kind: constants::TEXTIFY_ZERO_I32,
            width: constants::TEXTIFY_ZERO_I32,
            height: constants::TEXTIFY_ZERO_I32,
            width_bytes: constants::TEXTIFY_ZERO_I32,
            planes: constants::TEXTIFY_BITMAP_PLANES,
            bits_pixel: constants::TEXTIFY_ZERO_U16,
            bits: null_mut(),
        };
        let bitmap_info = unsafe {
            GetObjectW(
                clipboard_bitmap as Hgdiobj,
                size_of::<Bitmap>() as i32,
                (&mut bitmap as *mut Bitmap).cast(),
            )
        };
        if bitmap_info == constants::TEXTIFY_ZERO_I32
            || bitmap.width <= constants::TEXTIFY_ZERO_I32
            || bitmap.height <= constants::TEXTIFY_ZERO_I32
        {
            return Err(constants::TEXTIFY_CLIPBOARD_IMAGE_READ_ERROR.into());
        }

        let byte_len = (bitmap.width as usize)
            .checked_mul(bitmap.height as usize)
            .and_then(|pixels| pixels.checked_mul(constants::TEXTIFY_BITMAP_BYTES_PER_PIXEL))
            .ok_or_else(|| constants::TEXTIFY_CLIPBOARD_IMAGE_TOO_LARGE_ERROR.to_string())?;
        let mut pixels = vec![0; byte_len];
        let mut info = BitmapInfo {
            header: BitmapInfoHeader {
                size: size_of::<BitmapInfoHeader>() as u32,
                width: bitmap.width,
                height: -bitmap.height,
                planes: constants::TEXTIFY_BITMAP_PLANES,
                bit_count: constants::TEXTIFY_BITMAP_BITS_PER_PIXEL,
                compression: constants::TEXTIFY_BITMAP_RGB_COMPRESSION,
                size_image: constants::TEXTIFY_ZERO_U32,
                x_pels_per_meter: constants::TEXTIFY_ZERO_I32,
                y_pels_per_meter: constants::TEXTIFY_ZERO_I32,
                colors_used: constants::TEXTIFY_ZERO_U32,
                colors_important: constants::TEXTIFY_ZERO_U32,
            },
            colors: [RgbQuad {
                blue: constants::TEXTIFY_ZERO_U8,
                green: constants::TEXTIFY_ZERO_U8,
                red: constants::TEXTIFY_ZERO_U8,
                reserved: constants::TEXTIFY_ZERO_U8,
            }],
        };

        let screen_dc = unsafe { GetDC(null_mut()) };
        if screen_dc.is_null() {
            return Err(constants::TEXTIFY_CLIPBOARD_IMAGE_READ_ERROR.into());
        }
        let lines = unsafe {
            GetDIBits(
                screen_dc,
                clipboard_bitmap,
                constants::TEXTIFY_ZERO_U32,
                bitmap.height as u32,
                pixels.as_mut_ptr().cast(),
                &mut info,
                constants::TEXTIFY_DIB_RGB_COLORS,
            )
        };
        unsafe {
            ReleaseDC(null_mut(), screen_dc);
        }
        if lines != bitmap.height {
            return Err(constants::TEXTIFY_CLIPBOARD_IMAGE_READ_ERROR.into());
        }

        for pixel in pixels.chunks_exact_mut(constants::TEXTIFY_BITMAP_BYTES_PER_PIXEL) {
            pixel.swap(
                constants::TEXTIFY_BITMAP_RED_CHANNEL,
                constants::TEXTIFY_BITMAP_BLUE_CHANNEL,
            );
            pixel[constants::TEXTIFY_BITMAP_ALPHA_CHANNEL] = constants::TEXTIFY_OPAQUE_ALPHA;
        }

        Ok(TextifyClipboardImage {
            width: bitmap.width as u32,
            height: bitmap.height as u32,
            rgba_base64: STANDARD.encode(pixels),
        })
    })();

    unsafe {
        CloseClipboard();
    }
    result
}

#[cfg(not(target_os = "windows"))]
fn read_textify_clipboard_image_inner() -> Result<TextifyClipboardImage, String> {
    Err(constants::TEXTIFY_PLATFORM_UNSUPPORTED_ERROR.into())
}

#[tauri::command]
pub(crate) fn read_textify_clipboard_image() -> Result<TextifyClipboardImage, String> {
    read_textify_clipboard_image_inner()
}
